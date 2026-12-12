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

const addedActivities = []

export const fetchHomeDashboard = async () => {
  return {
    reminder: {
      id: "reminder-engine-oil",
      title: "Engine Oil Change",
      vehicleName: "Honda Activa 5G",
      scheduledAt: todayAtTen(),
    },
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
        id: "activity-general-service",
        title: "General Service",
        vehicleName: "Swift Dzire",
        createdAt: daysAgo(7),
        amount: 4200,
        category: "service",
      },
      {
        id: "activity-pulsar-petrol",
        title: "Petrol Fill-up",
        vehicleName: "Bajaj Pulsar 125",
        createdAt: daysAgo(12),
        amount: 600,
        category: "fuel",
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
