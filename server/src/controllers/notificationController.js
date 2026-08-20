const prisma = require('../config/db');

/**
 * Get Notifications for Authenticated User
 */
async function getNotifications(req, res) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const unreadCount = notifications.filter((n) => !n.readAt).length;

    return res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('getNotifications error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch notifications' });
  }
}

/**
 * Mark Notification as Read
 */
async function markAsRead(req, res) {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Not Found', message: 'Notification not found' });
    }

    if (notification.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'You cannot update this notification' });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return res.json({ message: 'Notification marked as read', notification: updated });
  } catch (err) {
    console.error('markAsRead error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to mark notification as read' });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
};
