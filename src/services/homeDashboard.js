import { addNotification } from "./notifications"

const daysAgo = (days) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

const todayAtTen = () => {
  const date = new Date()
  date.setHours(10, 0, 0, 0)
  return date.toISOString()
}

const tomorrowAtNine = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(9, 0, 0, 0)
  return date.toISOString()
}

const addedActivities = []
const addedReminders = []

export const fetchHomeDashboard = async () => {
  return {
    // One entry per vehicle that has something due.
    reminders: [
      ...addedReminders,
      {
        id: "reminder-engine-oil",
        title: "Engine Oil Change",
        vehicleName: "Honda Activa 5G",
        scheduledAt: todayAtTen(),
      },
      {
        id: "reminder-car-service",
        title: "General Service",
        vehicleName: "Swift Dzire",
        scheduledAt: tomorrowAtNine(),
      },
    ],
    activities: [
      ...addedActivities,
      {
        id: "activity-petrol-fill-up",
        title: "Fuel Fill-up",
        vehicleName: "Honda Activa 5G",
        createdAt: daysAgo(1),
        amount: 350,
        category: "fuel",
      },
      {
        id: "activity-dzire-fuel",
        title: "Petrol Fill-up",
        vehicleName: "Swift Dzire",
        createdAt: daysAgo(3),
        amount: 2500,
        category: "fuel",
      },
      {
        id: "activity-general-service",
        title: "General Service",
        vehicleName: "Swift Dzire",
        createdAt: daysAgo(7),
        amount: 4200,
        category: "service",
      },
      {
        id: "activity-activa-wash",
        title: "Bike Wash",
        vehicleName: "Honda Activa 5G",
        createdAt: daysAgo(9),
        amount: 120,
        category: "other",
      },
      {
        id: "activity-pulsar-petrol",
        title: "Petrol Fill-up",
        vehicleName: "Bajaj Pulsar 125",
        createdAt: daysAgo(12),
        amount: 600,
        category: "fuel",
      },
      {
        id: "activity-pulsar-chain",
        title: "Chain Lubrication",
        vehicleName: "Bajaj Pulsar 125",
        createdAt: daysAgo(15),
        amount: 150,
        category: "service",
      },
    ],
  }
}

export const addExpenseActivity = ({
  amount,
  vehicleName,
  category,
  title,
  createdAt,
  liters,
  odometer,
  fuelType,
  fullTank,
  notes,
}) => {
  const activity = {
    id: `activity-expense-${Date.now()}`,
    title,
    vehicleName,
    createdAt: createdAt ?? new Date().toISOString(),
    amount,
    category,
    liters,
    odometer,
    fuelType,
    fullTank,
    notes,
  }

  addedActivities.unshift(activity)
  addNotification({
    type: "expense",
    title: "Expense added",
    message: `${title} of ₹${amount} was added for ${vehicleName}.`,
  })
  return activity
}

export const addServiceActivity = ({
  vehicleName,
  serviceType,
  amount,
  createdAt,
  nextServiceDueAt,
  notes,
}) => {
  const activity = {
    id: `activity-service-${Date.now()}`,
    title: serviceType,
    vehicleName,
    createdAt: createdAt ?? new Date().toISOString(),
    category: "service",
    amount,
    notes,
  }

  addedActivities.unshift(activity)
  if (nextServiceDueAt) {
    addedReminders.unshift({
      id: `reminder-service-${activity.id}`,
      title: serviceType,
      vehicleName,
      scheduledAt: nextServiceDueAt,
    })
  }
  addNotification({
    type: "reminder",
    title: "Service record saved",
    message: `${serviceType} was logged for ${vehicleName}.`,
  })
  return activity
}

export const addOdometerActivity = ({
  vehicleName,
  odometer,
  createdAt,
}) => {
  const activity = {
    id: `activity-odometer-${Date.now()}`,
    title: "Odometer Updated",
    vehicleName,
    createdAt: createdAt ?? new Date().toISOString(),
    category: "km",
    amount: null,
    odometer,
  }

  addedActivities.unshift(activity)
  addNotification({
    type: "vehicle",
    title: "KM updated",
    message: `${vehicleName} odometer updated to ${new Intl.NumberFormat(
      "en-IN",
    ).format(odometer)} km.`,
  })
  return activity
}

export const addFuelActivity = ({ amount, vehicleName, liters, odometer }) =>
  addExpenseActivity({
    amount,
    vehicleName,
    category: "fuel",
    title: "Petrol Fill-up",
    liters,
    odometer,
  })
