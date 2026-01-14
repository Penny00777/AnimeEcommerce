import Notification from '../models/Notification.js'

export async function listMyNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return res.json({ notifications })
  } catch (error) {
    return next(error)
  }
}

export async function markNotificationAsRead(req, res, next) {
  try {
    const { id } = req.params

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: req.userId },
      { $set: { read: true } },
      { new: true },
    )

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' })
    }

    return res.json({ notification })
  } catch (error) {
    return next(error)
  }
}

export async function markAllNotificationsAsRead(req, res, next) {
  try {
    const result = await Notification.updateMany(
      { user: req.userId, read: false },
      { $set: { read: true } },
    )

    return res.json({ updated: result.modifiedCount || 0 })
  } catch (error) {
    return next(error)
  }
}

