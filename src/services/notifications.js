// Notifications about the user's vehicles. Anything can add one with
// addNotification(); screens subscribe to see the list update.

const hoursAgo = (hours) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()

// Sample entries until real reminders come from a backend.
let notifications = [
  {
    id: "notification-oil-change",
    type: "reminder",
    title: "Engine Oil Change due today",
    message: "Honda Activa 5G is due for an oil change at 10:00 am.",
    createdAt: hoursAgo(2),
    read: false,
  },
  {
    id: "notification-car-service",
    type: "reminder",
    title: "General Service tomorrow",
    message: "Swift Dzire has a service scheduled for tomorrow at 9:00 am.",
    createdAt: hoursAgo(5),
    read: false,
  },
]

const listeners = new Set()

const emit = () => listeners.forEach((listener) => listener())

export const getNotifications = () => notifications

export const subscribeToNotifications = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// type: "vehicle" | "reminder" | "expense"
export const addNotification = ({ type, title, message }) => {
  notifications = [
    {
      id: `notification-${Date.now()}-${notifications.length}`,
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    },
    ...notifications,
  ]
  emit()
}

export const markNotificationRead = (id) => {
  if (notifications.every((item) => item.id !== id || item.read)) return

  notifications = notifications.map((item) =>
    item.id === id ? { ...item, read: true } : item,
  )
  emit()
}

export const removeAllNotifications = () => {
  if (notifications.length === 0) return

  notifications = []
  emit()
}

export const markAllNotificationsRead = () => {
  if (notifications.every((item) => item.read)) return

  notifications = notifications.map((item) => ({ ...item, read: true }))
  emit()
}