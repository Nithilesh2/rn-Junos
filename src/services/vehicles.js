const VEHICLE_IMAGES = {
  Bike: require("../../assets/images/bike.png"),
  Scooter: require("../../assets/images/scooty.png"),
  Car: require("../../assets/images/car.png"),
};

let vehicles = [
  {
    id: "bike",
    type: "Bike",
    name: "Bajaj Pulsar 125",
    image: VEHICLE_IMAGES.Bike,
  },
  {
    id: "scooter",
    type: "Scooter",
    name: "Honda Activa 5G",
    image: VEHICLE_IMAGES.Scooter,
  },
  {
    id: "car",
    type: "Car",
    name: "Swift Dzire",
    image: VEHICLE_IMAGES.Car,
  },
];

const listeners = new Set();

export const getVehicles = () => vehicles;

export const subscribeToVehicles = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const addVehicle = ({ name, type }) => {
  const trimmedName = name.trim();
  const image = VEHICLE_IMAGES[type];

  if (!trimmedName || !image) {
    throw new Error("A vehicle name and supported type are required.");
  }

  const vehicle = {
    id: `vehicle-${Date.now()}-${vehicles.length}`,
    type,
    name: trimmedName,
    image,
  };

  vehicles = [vehicle, ...vehicles];
  listeners.forEach((listener) => listener());
  return vehicle;
};
