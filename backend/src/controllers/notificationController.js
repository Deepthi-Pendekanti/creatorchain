import Notification from '../models/Notification.js'
import { formatAddress } from '../utils/crypto.js'

export const getNotifications = async (req, res) => {
  try {
    const user = formatAddress(req.user.address)

    const notifications = await Notification.find({ user })
      .sort('-createdAt')
      .limit(50)

    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params

    await Notification.updateOne({ _id: id }, { read: true })

    res.json({ message: 'Notification marked as read' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params

    await Notification.deleteOne({ _id: id })

    res.json({ message: 'Notification deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const markAllAsRead = async (req, res) => {
  try {
    const user = formatAddress(req.user.address)

    await Notification.updateMany({ user }, { read: true })

    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
