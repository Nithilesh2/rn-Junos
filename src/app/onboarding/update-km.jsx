import { FONT_SIZE } from "../../constants/typography";
import { router, useLocalSearchParams } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "../../components/AppText";
import VehicleActionLayout, {
  VehicleDateField,
  VehicleFormField,
} from "../../components/VehicleActionLayout";
import VehiclePicker from "../../components/VehiclePicker";
import { addOdometerActivity } from "../../services/homeDashboard";
import {
  getVehicles,
  subscribeToVehicles,
  updateVehicleOdometer,
} from "../../services/vehicles";

const MAX_ODOMETER_KM = 9_999_999;

const formatDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}/${date.getFullYear()}`;

const parseDate = (value) => {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

const UpdateKm = () => {
  const { vehicleId: requestedVehicleId } = useLocalSearchParams();
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const initialVehicle =
    vehicles.find((vehicle) => vehicle.id === requestedVehicleId) ??
    vehicles[0] ??
    null;
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    initialVehicle?.id ?? null,
  );
  const [odometer, setOdometer] = useState(() =>
    initialVehicle?.odometerKm == null
      ? ""
      : String(initialVehicle.odometerKm),
  );
  const [date, setDate] = useState(() => formatDate(new Date()));
  const [error, setError] = useState("");
  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === selectedVehicleId,
  );

  const selectVehicle = (id) => {
    const vehicle = vehicles.find((item) => item.id === id);
    setSelectedVehicleId(id);
    setOdometer(
      vehicle?.odometerKm == null ? "" : String(vehicle.odometerKm),
    );
    setError("");
  };

  const saveOdometer = () => {
    const reading = Number(odometer);
    const loggedAt = parseDate(date);
    if (!selectedVehicle) {
      setError("Select a vehicle.");
      return;
    }
    if (!odometer.trim() || !Number.isInteger(reading) || reading < 0) {
      setError("Enter a valid whole-number odometer reading.");
      return;
    }
    if (reading > MAX_ODOMETER_KM) {
      setError("Odometer reading cannot exceed 9,999,999 km.");
      return;
    }
    if (!loggedAt) {
      setError("Enter a valid date in DD/MM/YYYY format.");
      return;
    }

    updateVehicleOdometer(selectedVehicle.id, reading);
    addOdometerActivity({
      vehicleName: selectedVehicle.name,
      odometer: reading,
      createdAt: loggedAt.toISOString(),
    });
    router.back();
  };

  const heroVisual = (
    <View style={styles.gauge}>
      <View style={styles.gaugeArc}>
        <AppText style={styles.gaugeNeedle}>⌁</AppText>
      </View>
      <View style={styles.gaugeReadout}>
        <AppText style={styles.gaugeValue}>
          {odometer ? Number(odometer).toLocaleString("en-IN") : "00000"}
        </AppText>
      </View>
    </View>
  );

  return (
    <VehicleActionLayout
      title="Update KM"
      subtitle="Keep your odometer updated"
      heroVisual={heroVisual}
      buttonTitle="Update KM"
      disabled={!selectedVehicle}
      onSubmit={saveOdometer}
    >
      <VehiclePicker
        vehicles={vehicles}
        selectedId={selectedVehicleId}
        onSelect={selectVehicle}
      />
      <VehicleFormField
        label="Current KM"
        required
        value={odometer}
        onChangeText={(value) => {
          setOdometer(value.replace(/[^\d]/g, "").slice(0, 7));
          setError("");
        }}
        placeholder="Enter current odometer reading"
        keyboardType="number-pad"
        maxLength={7}
      />
      <VehicleDateField
        label="Date"
        required
        value={date}
        onChangeText={(value) => {
          setDate(value);
          setError("");
        }}
      />
      {error ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </VehicleActionLayout>
  );
};

export default UpdateKm;

const styles = StyleSheet.create({
  gauge: {
    width: 106,
    height: 94,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 6,
    borderRadius: 28,
    backgroundColor: "#EDE7FF",
  },
  gaugeArc: {
    width: 55,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 6,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderColor: "#8770E8",
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
  },
  gaugeNeedle: {
    marginTop: 12,
    fontSize: FONT_SIZE.icon,
    lineHeight: 30,
    color: "#3D368C",
    transform: [{ rotate: "-35deg" }],
  },
  gaugeReadout: {
    minWidth: 66,
    alignItems: "center",
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#343247",
  },
  gaugeValue: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  error: {
    marginTop: 1,
    marginBottom: 8,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
  },
});
