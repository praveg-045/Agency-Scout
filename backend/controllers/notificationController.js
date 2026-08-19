const Notification = require('../models/Notification');

/** GET /api/notifications — current user's notifications (newest first) */
exports.list = async (req, res) => {
  try {
    const notifs = await Notification.find({
      recipient: req.user.id,
      recipientType: req.user.role,
    }).sort({ createdAt: -1 }).limit(50);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      recipientType: req.user.role,
      isRead: false,
    });

    return res.json({ ok: true, notifications: notifs, unreadCount });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** PATCH /api/notifications/:id/read */
exports.markRead = async (req, res) => {
  try {
    const n = await Notification.findById(req.params.id);
    if (!n) return res.status(404).json({ ok: false, message: 'Notification not found' });
    if (String(n.recipient) !== String(req.user.id)) {
      return res.status(403).json({ ok: false, message: 'Not yours' });
    }
    n.isRead = true;
    await n.save();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** PATCH /api/notifications/read-all */
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, recipientType: req.user.role, isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};
