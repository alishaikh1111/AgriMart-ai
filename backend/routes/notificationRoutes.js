/**
 * Agriamart AI - Notification System Routes
 */

const { Notification } = require('../models');
const { protect } = require('../middleware/auth');

function registerNotificationRoutes(router) {
  // Get logged-in user notifications
  router.get('/api/notifications', protect, (req, res) => {
    try {
      const userNotifications = Notification.find().filter(
        n => n.recipientId === req.user._id || n.recipientId === 'all' || (req.user.role === 'admin' && n.recipientId === 'admin')
      );
      userNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, count: userNotifications.length, notifications: userNotifications });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // Mark notification as read
  router.put('/api/notifications/:id/read', protect, (req, res) => {
    try {
      const updated = Notification.findByIdAndUpdate(req.params.id, { isRead: true });
      return res.json({ success: true, notification: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerNotificationRoutes;
