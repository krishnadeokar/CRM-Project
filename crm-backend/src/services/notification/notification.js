const Notification = require('../../models/Notification');

/**
 * Get all notifications for a user
 * @param {string} userId
 * @returns {Array} List of notifications
 */
const getNotifications = async (userId) => {
    return await Notification.find({ userId })
        .sort({ createdAt: -1 });
};

/**
 * Get unread notification count for a user
 * @param {string} userId
 * @returns {number} Count of unread notifications
 */
const getUnreadCount = async (userId) => {
    return await Notification.countDocuments({ userId, isRead: false });
};

/**
 * Mark a notification as read
 * @param {string} id - Notification ID
 * @returns {Object} Updated notification
 */
const markAsRead = async (id) => {
    const notification = await Notification.findById(id);
    if (!notification) {
        const error = new Error('Notification not found');
        error.statusCode = 404;
        throw error;
    }
    notification.isRead = true;
    await notification.save();
    return notification;
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId
 * @returns {Object} Update result
 */
const markAllAsRead = async (userId) => {
    return await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true }
    );
};

module.exports = { getNotifications, getUnreadCount, markAsRead, markAllAsRead };
