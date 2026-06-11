const User = require('../../models/User');
const generateToken = require('../../utils/generateToken');
const sendEmail = require('../../utils/sendEmail');
const jwt = require('jsonwebtoken');

/**
 * Register a new admin user
 * @param {Object} userData - { userName, email, password }
 * @returns {Object} User data with token
 */
const registerUser = async (userData) => {
    const { name, userName, email, password } = userData;
    const finalName = name || userName;

    const userExists = await User.findOne({ email });
    if (userExists) {
        const error = new Error('User already exists');
        error.statusCode = 400;
        throw error;
    }

    const user = await User.create({
        name: finalName,
        email,
        password,
        role: 'Admin'
    });

    if (!user) {
        const error = new Error('Invalid user data');
        error.statusCode = 400;
        throw error;
    }

    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role, user.name, user.email)
    };
};

/**
 * Authenticate user and return token
 * @param {string} email
 * @param {string} password
 * @returns {Object} User data with token
 */
const loginUser = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
        // Only Admin, Manager, and Agent can access the app
        const allowedRoles = ['Admin', 'Manager', 'Agent', 'Customer'];
        if (!allowedRoles.includes(user.role)) {
            const error = new Error('Access denied. Only Admin, Manager, and Agent users can login.');
            error.statusCode = 403;
            throw error;
        }

        return {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role, user.name, user.email)
        };
    }

    console.log('Login failed for email:', email);
    if (!user) {
        console.log('Reason: User not found');
    } else {
        console.log('Reason: Password mismatch');
    }

    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
};

/**
 * Get current logged-in user profile
 * @param {string} userId
 * @returns {Object} User data (without password)
 */
const getCurrentUser = async (userId) => {
    const user = await User.findById(userId).select('-password');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Forgot password — generate reset token and send email
 * @param {string} email
 */
const forgotPassword = async (email) => {
    const user = await User.findOne({ email });

    // Always return success (don't reveal if email exists)
    if (!user) return;

    // Generate JWT token with 15-min expiry
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });

    // Save token
    await User.findByIdAndUpdate(user._id, {
        resetPasswordToken: token
    });

    // Build reset URL
    const portalUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${portalUrl}/reset-password?token=${token}`;

    await sendEmail({
        to: user.email,
        subject: 'Password Reset Request — CRM Portal',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <div style="display: inline-block; background: #4f46e5; color: white; width: 48px; height: 48px; border-radius: 12px; line-height: 48px; font-size: 20px;">🔑</div>
                </div>

                <h2 style="text-align: center; color: #111827; margin: 0 0 8px;">Reset Your Password</h2>
                <p style="text-align: center; color: #6b7280; font-size: 14px; margin: 0 0 24px;">
                    We received a request to reset the password for your account. Click the button below to set a new password.
                </p>

                <div style="text-align: center; margin-bottom: 24px;">
                    <a href="${resetUrl}" style="display: inline-block; background: #4f46e5; color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: 600; font-size: 14px;">
                        Reset Password
                    </a>
                </div>

                <p style="text-align: center; color: #9ca3af; font-size: 12px; margin: 0 0 8px;">
                    This link will expire in <strong>15 minutes</strong>.
                </p>
                <p style="text-align: center; color: #9ca3af; font-size: 12px; margin: 0;">
                    If you didn't request this, you can safely ignore this email.
                </p>
            </div>
        `,
    });
};

/**
 * Reset password using token
 * @param {string} token - Raw token from URL
 * @param {string} newPassword
 */
const resetPassword = async (token, newPassword) => {
    try {
        // Verify token expiry and signature
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findOne({
            _id: decoded.id,
            resetPasswordToken: token
        });

        if (!user) {
            throw new Error('Token does not match');
        }

        // Update password and clear token
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        await user.save();
    } catch (err) {
        const error = new Error('Invalid or expired reset token');
        error.statusCode = 400;
        throw error;
    }
};

module.exports = { registerUser, loginUser, getCurrentUser, forgotPassword, resetPassword };
