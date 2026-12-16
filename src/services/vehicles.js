const VEHICLE_IMAGES = {
  Bike: require("../../assets/images/bike.png"),
  Scooter: require("../../assets/images/scooty.png"),
  Car: require("../../assets/images/car.png"),
};

let vehicles = [
  {
    id: "bike",
    type: "Bike",
    brand: "Bajaj",
    name: "Bajaj Pulsar 125",
    image: VEHICLE_IMAGES.Bike,
    registration: "TS 09 CD 5678",
    mileage: "46.5 km/l",
    distance: "8,420 km",
    odometerKm: 8420,
    monthlySpend: "₹4,800",
    serviceDue: "500 km",
    nextService: "Engine Oil Change",
  },
  {
    id: "scooter",
    type: "Scooter",
    brand: "Honda",
    name: "Honda Activa 5G",
    image: VEHICLE_IMAGES.Scooter,
    registration: "TS 09 EF 9012",
    mileage: "52.1 km/l",
    distance: "6,850 km",
    odometerKm: 6850,
    monthlySpend: "₹3,200",
    serviceDue: "2,300 km",
    nextService: "General Service",
  },
  {
    id: "car",
    type: "Car",
    brand: "Maruti Suzuki",
    name: "Swift Dzire",
    image: VEHICLE_IMAGES.Car,
    registration: "TS 09 AB 1234",
    mileage: "48.2 km/l",
    distance: "12,640 km",
    odometerKm: 12640,
    monthlySpend: "₹12,400",
    serviceDue: "1,200 km",
    nextService: "Engine Oil Change",
  },
];

const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

export const getVehicles = () => vehicles;

export const subscribeToVehicles = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const addVehicle = ({ brand, name, registration, purchaseDate, type }) => {
  const trimmedName = name.trim();
  const trimmedBrand = brand?.trim() ?? "";
  const normalizedRegistration = registration?.trim().toUpperCase() ?? "";
  const image = VEHICLE_IMAGES[type];

  if (
    !trimmedBrand ||
    !trimmedName ||
    // Series can be 1 or 2 letters, e.g. "TS 08 Q 0123" or "TS 02 QX 1234"
    !/^[A-Z]{2} \d{2} [A-Z]{1,2} \d{4}$/.test(normalizedRegistration) ||
    !purchaseDate ||
    !image
  ) {
    throw new Error("Complete all required vehicle details.");
  }

  const vehicle = {
    id: `vehicle-${Date.now()}-${vehicles.length}`,
    type,
    brand: trimmedBrand,
    name: trimmedName,
    image,
    registration: normalizedRegistration,
    purchaseDate,
    mileage: "—",
    distance: "—",
    odometerKm: null,
    monthlySpend: "₹0",
    serviceDue: "Not scheduled",
    nextService: "Service not scheduled",
  };

  vehicles = [vehicle, ...vehicles];
  emit();
  return vehicle;
};

export const removeVehicle = (vehicleId) => {
  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) {
    throw new Error(`Vehicle "${vehicleId}" was not found.`);
  }

  vehicles = vehicles.filter((item) => item.id !== vehicleId);
  emit();
  return vehicle;
};

export const updateVehicleOdometer = (vehicleId, odometerKm) => {
  if (
    !Number.isInteger(odometerKm) ||
    odometerKm < 0 ||
    odometerKm > 9_999_999
  ) {
    throw new Error("The odometer reading must be between 0 and 9,999,999.");
  }

  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) {
    throw new Error(`Vehicle "${vehicleId}" was not found.`);
  }

  const distance = `${new Intl.NumberFormat("en-IN").format(odometerKm)} km`;
  vehicles = vehicles.map((item) =>
    item.id === vehicleId ? { ...item, distance, odometerKm } : item,
  );
  emit();
  return vehicles.find((item) => item.id === vehicleId);
};