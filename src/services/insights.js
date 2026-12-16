export const INSIGHT_PERIODS = [
  "This Month",
  "Last Month",
  "This Year",
  "All Time",
];

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const getPeriodRange = (period, now = new Date()) => {
  if (period === "This Month") {
    return {
      start: startOfMonth(now),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    };
  }
  if (period === "Last Month") {
    return {
      start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      end: startOfMonth(now),
    };
  }
  if (period === "This Year") {
    return {
      start: new Date(now.getFullYear(), 0, 1),
      end: new Date(now.getFullYear() + 1, 0, 1),
    };
  }
  return null;
};

const getSelectedVehicleNames = (vehicles, vehicleId) =>
  new Set(
    vehicles
      .filter((vehicle) => !vehicleId || vehicle.id === vehicleId)
      .map((vehicle) => vehicle.name),
  );

export const filterInsightActivities = (
  activities,
  vehicles,
  period,
  vehicleId,
) => {
  const names = getSelectedVehicleNames(vehicles, vehicleId);
  const range = getPeriodRange(period);

  return activities.filter((activity) => {
    if (!names.has(activity.vehicleName)) return false;
    if (!range) return true;

    const createdAt = new Date(activity.createdAt);
    return (
      Number.isFinite(createdAt.getTime()) &&
      createdAt >= range.start &&
      createdAt < range.end
    );
  });
};

export const getCategoryTotals = (activities) => {
  const totals = new Map();
  for (const activity of activities) {
    const amount = Number(activity.amount);
    if (!activity.category || !Number.isFinite(amount) || amount <= 0) continue;
    totals.set(
      activity.category,
      (totals.get(activity.category) ?? 0) + amount,
    );
  }
  return Array.from(totals, ([category, amount]) => ({ category, amount })).sort(
    (first, second) => second.amount - first.amount,
  );
};

export const getTotalExpenses = (activities) =>
  getCategoryTotals(activities).reduce((total, item) => total + item.amount, 0);

export const getMonthlyExpenseSeries = (
  activities,
  vehicles,
  vehicleId,
  count = 6,
) => {
  const names = getSelectedVehicleNames(vehicles, vehicleId);
  const months = Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (count - index - 1));
    return {
      key: monthKey(date),
      label: date.toLocaleDateString("en-US", { month: "short" }),
      amount: 0,
    };
  });
  const monthByKey = new Map(months.map((month) => [month.key, month]));

  for (const activity of activities) {
    if (!names.has(activity.vehicleName)) continue;
    const amount = Number(activity.amount);
    const createdAt = new Date(activity.createdAt);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(createdAt.getTime())) {
      continue;
    }
    const month = monthByKey.get(monthKey(createdAt));
    if (month) month.amount += amount;
  }

  return months;
};

export const getVehicleMileage = (vehicle) => {
  const mileage = Number.parseFloat(vehicle.mileage);
  return Number.isFinite(mileage) ? mileage : null;
};

export const getVehicleDistanceKm = (vehicle) => {
  if (Number.isFinite(vehicle.odometerKm)) return vehicle.odometerKm;
  const distance = Number.parseFloat(String(vehicle.distance).replace(/,/g, ""));
  return Number.isFinite(distance) ? distance : null;
};

const getRecentMonths = (count = 6) =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (count - index - 1));
    return {
      key: monthKey(date),
      label: date.toLocaleDateString("en-US", { month: "short" }),
      total: 0,
      observations: 0,
    };
  });

const buildVehicleOdometerGroups = (activities, vehicles, vehicleId) => {
  const names = getSelectedVehicleNames(vehicles, vehicleId);
  const groups = new Map();
  for (const activity of activities) {
    if (
      !names.has(activity.vehicleName) ||
      !Number.isFinite(Number(activity.odometer)) ||
      !Number.isFinite(new Date(activity.createdAt).getTime())
    ) {
      continue;
    }
    const group = groups.get(activity.vehicleName) ?? [];
    group.push(activity);
    groups.set(activity.vehicleName, group);
  }
  for (const group of groups.values()) {
    group.sort(
      (first, second) =>
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime(),
    );
  }
  return groups;
};

export const getMileageTrend = (activities, vehicles, vehicleId, count = 6) => {
  const months = getRecentMonths(count);
  const monthByKey = new Map(months.map((month) => [month.key, month]));
  const fuelLogs = activities.filter(
    (activity) =>
      activity.category === "fuel" &&
      Number(activity.liters) > 0 &&
      activity.odometer != null &&
      activity.odometer !== "" &&
      Number.isFinite(Number(activity.odometer)),
  );

  for (const logs of buildVehicleOdometerGroups(fuelLogs, vehicles, vehicleId).values()) {
    for (let index = 1; index < logs.length; index += 1) {
      const previous = logs[index - 1];
      const current = logs[index];
      if (!previous.fullTank || !current.fullTank) continue;

      const previousOdometer = Number(previous.odometer);
      const distance = Number(current.odometer) - previousOdometer;
      const liters = Number(current.liters);
      const month = monthByKey.get(monthKey(new Date(current.createdAt)));
      if (distance <= 0 || liters <= 0 || !month) continue;
      month.total += distance / liters;
      month.observations += 1;
    }
  }

  return months.map((month) => ({
    ...month,
    value: month.observations ? month.total / month.observations : null,
  }));
};

export const getDistanceTrend = (activities, vehicles, vehicleId, count = 6) => {
  const months = getRecentMonths(count);
  const monthByKey = new Map(months.map((month) => [month.key, month]));
  const odometerLogs = activities.filter(
    (activity) =>
      activity.category === "km" &&
      Number.isFinite(Number(activity.odometer)),
  );

  for (const logs of buildVehicleOdometerGroups(odometerLogs, vehicles, vehicleId).values()) {
    for (let index = 1; index < logs.length; index += 1) {
      const current = logs[index];
      const distance = Number(current.odometer) - Number(logs[index - 1].odometer);
      const month = monthByKey.get(monthKey(new Date(current.createdAt)));
      if (distance <= 0 || !month) continue;
      month.total += distance;
      month.observations += 1;
    }
  }

  return months.map((month) => ({
    ...month,
    value: month.observations ? month.total : null,
  }));
};
