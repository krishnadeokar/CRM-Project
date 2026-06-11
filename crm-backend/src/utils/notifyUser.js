const Notification = require('../models/Notification');
const User = require('../models/User');
// const sendMail = require('./sendMail');
// const { sendPushNotification } = require('./sendPushNotification');

/**
 * Utility to notify a user — creates in-app notification, sends email, and/or push notification.
 * @param {Object} options
 * @param {string} options.userId - User to notify (required)
 * @param {string} options.title - Notification title
 * @param {string} options.body - Notification body/description
 * @param {string} options.path - Deep-link path for the notification (e.g. '/lead-details/123')
 * @param {boolean} options.addNotification - Whether to save an in-app notification (default: true)
 * @param {boolean} options.sendPush - Whether to send a push notification
 * @param {boolean} options.sendEmail - Whether to send an email
 * @param {string} options.subject - Email subject (used with sendEmail)
 * @param {string} options.message - Email body content (used with sendEmail)
 * @param {boolean} options.isHtml - Whether the email message is HTML
 */
const notifyUser = async ({
    userId,
    title,
    body,
    path,
    addNotification = true,
    sendPush = false,
    sendEmail = false,
    subject,
    message,
    isHtml = false,
}) => {
    if (!userId) return;

    const user = await User.findById(userId);
    if (!user) return;

    // 1. Save in-app notification
    if (addNotification) {
        await Notification.create({
            userId,
            title,
            body,
            path,
        });
    }

    // 2. Send push notification (uncomment when Firebase is configured)
    // if (sendPush && user.fcmToken) {
    //     await sendPushNotification({
    //         title,
    //         body,
    //         token: user.fcmToken,
    //     });
    // }

    // 3. Send email (uncomment when email utility is configured)
    // if (sendEmail && user.email) {
    //     await sendMail({
    //         to: user.email,
    //         subject,
    //         message,
    //         isHtml,
    //     });
    // }
};

module.exports = { notifyUser };
