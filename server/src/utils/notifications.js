import Notification from '../models/Notification.js'

export async function createNotification(userId, { title, message, type = 'info', meta } = {}) {
  if (!userId || !title || !message) return null

  try {
    const notification = await Notification.create({
      user: userId,
      title: String(title).slice(0, 200),
      message: String(message).slice(0, 2000),
      type,
      meta: meta || undefined,
    })
    return notification
  } catch (error) {
    return null
  }
}

export async function markNotificationRead(userId, id) {
  if (!userId || !id) return null
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { $set: { read: true } },
    { new: true },
  )
  return notification
}

export async function markAllNotificationsRead(userId) {
  if (!userId) return 0
  const result = await Notification.updateMany(
    { user: userId, read: false },
    { $set: { read: true } },
  )
  return result.modifiedCount || 0
}

