import { FONT_SIZE } from "../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "../../components/AppText";
import { BRAND_GRADIENT_COLORS } from "../../components/GradientText";
import VehicleActionLayout, {
  VehicleDateField,
  VehicleFormField,
} from "../../components/VehicleActionLayout";
import VehiclePicker from "../../components/VehiclePicker";
import { addServiceActivity } from "../../services/homeDashboard";
import {
  getVehicles,
  subscribeToVehicles,
} from "../../services/vehicles";

const SERVICE_TYPES = [
  "General Service",
  "Engine Oil Change",
  "Repair",
  "Others",
];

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

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
};

const getNextServiceDate = () => {
  const date = new Date();
  date.setMonth(date.getMonth() + 6);
  return date;
};

const AddService = () => {
  const { vehicleId: requestedVehicleId } = useLocalSearchParams();
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    () =>
      vehicles.find((vehicle) => vehicle.id === requestedVehicleId)?.id ??
      vehicles[0]?.id ??
      null,
  );
  const [serviceType, setServiceType] = useState(null);
  const [otherServiceType, setOtherServiceType] = useState("");
  const [serviceDate, setServiceDate] = useState(() => formatDate(new Date()));
  const [nextServiceDate, setNextServiceDate] = useState(() =>
    formatDate(getNextServiceDate()),
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === selectedVehicleId,
  );

  const saveService = () => {
    const date = parseDate(serviceDate);
    const dueDate = parseDate(nextServiceDate);
    const savedServiceType =
      serviceType === "Others" ? otherServiceType.trim() : serviceType;
    if (!selectedVehicle) {
      setError("Select a vehicle.");
      return;
    }
    if (!serviceType) {
      setError("Select a service type.");
      return;
    }
    if (!savedServiceType) {
      setError("Enter the service performed.");
      return;
    }
    if (!date) {
      setError("Enter a valid service date in DD/MM/YYYY format.");
      return;
    }
    if (!dueDate || dueDate <= date) {
      setError("Next service date must be after the service date.");
      return;
    }

    addServiceActivity({
      vehicleName: selectedVehicle.name,
      serviceType: savedServiceType,
      createdAt: date.toISOString(),
      nextServiceDueAt: dueDate.toISOString(),
      notes: notes.trim() || undefined,
    });
    router.back();
  };

  return (
    <VehicleActionLayout
      title="Log Service"
      subtitle="Record your service details"
      heroImage={require("../../../assets/images/Repair_Gear_1.png")}
      buttonTitle="Save Service Record"
      disabled={!selectedVehicle}
      onSubmit={saveService}
    >
      <VehiclePicker
        vehicles={vehicles}
        selectedId={selectedVehicleId}
        onSelect={setSelectedVehicleId}
      />

      <View style={styles.sectionLabelRow}>
        <AppText style={styles.sectionLabel}>Service Type</AppText>
        <AppText style={styles.requiredMarker}>*</AppText>
      </View>
      <View style={styles.serviceTypes}>
        {SERVICE_TYPES.map((type) => {
          const selected = type === serviceType;
          const label = (
            <AppText
              style={[
                styles.serviceTypeText,
                selected && styles.selectedServiceTypeText,
              ]}
            >
              {type}
            </AppText>
          );
          return (
            <Pressable
              key={type}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                setServiceType(type);
                setError("");
              }}
            >
              {selected ? (
                <LinearGradient
                  colors={BRAND_GRADIENT_COLORS}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.selectedServiceTypeBorder}
                >
                  <View style={styles.selectedServiceType}>{label}</View>
                </LinearGradient>
              ) : (
                <View style={styles.serviceType}>{label}</View>
              )}
            </Pressable>
          );
        })}
      </View>

      {serviceType === "Others" ? (
        <VehicleFormField
          label="Service Performed"
          required
          value={otherServiceType}
          onChangeText={(value) => {
            setOtherServiceType(value);
            setError("");
          }}
          placeholder="Enter the service performed"
        />
      ) : null}

      <VehicleDateField
        label="Date"
        required
        value={serviceDate}
        onChangeText={(value) => {
          setServiceDate(value);
          setError("");
        }}
      />
      <VehicleDateField
        label="Next Service Due"
        required
        value={nextServiceDate}
        onChangeText={(value) => {
          setNextServiceDate(value);
          setError("");
        }}
      />
      <VehicleFormField
        label="Notes (Optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="e.g. Oil change, check brakes"
      />

      {error ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </VehicleActionLayout>
  );
};

export default AddService;

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "600",
    color: "#333545",
  },
  sectionLabelRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  requiredMarker: {
    marginLeft: 3,
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "700",
    color: "#B42318",
  },
  serviceTypes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 12,
  },
  serviceType: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E8E5EF",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
  },
  selectedServiceTypeBorder: {
    padding: 1.5,
    borderRadius: 18,
  },
  selectedServiceType: {
    minHeight: 31,
    justifyContent: "center",
    paddingHorizontal: 9,
    borderRadius: 16,
    backgroundColor: "#F1ECFF",
  },
  serviceTypeText: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "500",
    color: "#646675",
  },
  selectedServiceTypeText: {
    color: "#5B35B5",
    fontWeight: "700",
  },
  error: {
    marginTop: 1,
    marginBottom: 8,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
  },
});
