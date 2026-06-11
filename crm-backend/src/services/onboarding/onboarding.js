const User = require('../../models/User');
const generatePassword = require('../../utils/generatePassword');
const sendEmail = require('../../utils/sendEmail');
const jwt = require('jsonwebtoken');

/**
 * Handle lead conversion: send email and create application
 * This assumes the lead is already marked as converted in the DB.
 */
const handleLeadConversion = async (lead) => {
    if (!lead.email) {
        console.warn(`[Onboarding] Cannot convert lead ${lead._id} lacking email.`);
        return;
    }

    // 1. Create a user (or find existing)
    let user = await User.findOne({ email: lead.email });
    let isNewUser = false;

    if (!user) {
        isNewUser = true;
        const tempPassword = generatePassword(16);

        user = await User.create({
            name: lead.name,
            email: lead.email,
            password: tempPassword,
            role: 'Customer',
            leadId: lead._id,
        });
    }

    // Send onboarding email if:
    //   - brand new user, OR
    //   - existing user who never received a reset token (onboarding email was never sent)
    const needsOnboarding = isNewUser || !user.resetPasswordToken;

    if (needsOnboarding) {
        // Generate a reset token so the customer can set their own password
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

        await User.findByIdAndUpdate(user._id, {
            resetPasswordToken: token,
            // Ensure role is Customer in case the existing user had a different role
            role: 'Customer',
        });

        // Send welcome email with "Set Your Password" link
        const portalUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const setPasswordUrl = `${portalUrl}/reset-password?token=${token}`;

        try {
            await sendEmail({
                to: lead.email,
                subject: 'Welcome to CRM Portal — Set Your Password',
                html: `
                    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb;">
                        <div style="text-align: center; margin-bottom: 24px;">
                            <div style="display: inline-block; background: #4f46e5; color: white; width: 48px; height: 48px; border-radius: 12px; line-height: 48px; font-size: 20px;">🔐</div>
                        </div>

                        <h2 style="text-align: center; color: #111827; margin: 0 0 8px;">Welcome, ${lead.name}!</h2>
                        <p style="text-align: center; color: #6b7280; font-size: 14px; margin: 0 0 24px;">
                            Your customer account has been created. Click the button below to set your password and get started.
                        </p>

                        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 24px; text-align: center;">
                            <span style="color: #6b7280; font-size: 13px;">Your login email:</span>
                            <p style="color: #111827; font-size: 15px; font-weight: 600; margin: 4px 0 0;">${lead.email}</p>
                        </div>

                        <div style="text-align: center; margin-bottom: 24px;">
                            <a href="${setPasswordUrl}" style="display: inline-block; background: #4f46e5; color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: 600; font-size: 14px;">
                                Set Your Password
                            </a>
                        </div>

                        <p style="text-align: center; color: #9ca3af; font-size: 12px; margin: 0 0 4px;">
                            This link will expire in <strong>24 hours</strong>.
                        </p>
                        <p style="text-align: center; color: #9ca3af; font-size: 12px; margin: 0;">
                            If you didn't expect this email, you can safely ignore it.
                        </p>
                    </div>
                `,
            });
            console.log(`[Onboarding] Welcome email sent to ${lead.email}`);
        } catch (emailError) {
            console.error('[Onboarding] Email failed:', emailError.message);
            // Only roll back if this was a brand new user we just created
            if (isNewUser) {
                await User.findByIdAndDelete(user._id);
            }
            throw emailError;
        }
    } else {
        console.log(`[Onboarding] User ${lead.email} already onboarded (has resetPasswordToken), skipping email.`);
    }

    return user;
};

module.exports = { handleLeadConversion };

