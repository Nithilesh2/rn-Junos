import { FONT_SIZE } from "../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import AppText from "../../components/AppText";
import { BRAND_GRADIENT_COLORS } from "../../components/GradientText";
import VehicleActionLayout, {
  VehicleDateField,
  VehicleFormField,
  VehicleRegistrationField,
} from "../../components/VehicleActionLayout";
import { addVehicle } from "../../services/vehicles";

const VEHICLE_TYPES = [
  {
    id: "Car",
    image: require("../../../assets/images/car.png"),
  },
  {
    id: "Bike",
    image: require("../../../assets/images/bike.png"),
  },
  {
    id: "Scooter",
    image: require("../../../assets/images/scooty.png"),
  },
];

const VEHICLE_IMAGES = Object.fromEntries(
  VEHICLE_TYPES.map((vehicleType) => [vehicleType.id, vehicleType.image]),
);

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

const formatDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}/${date.getFullYear()}`;

const AddVehicle = () => {
  const [type, setType] = useState(null);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [registrationSegments, setRegistrationSegments] = useState([
    "",
    "",
    "",
    "",
  ]);
  const registration = registrationSegments.join(" ");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [error, setError] = useState("");

  const saveVehicle = () => {
    if (
      !type ||
      !brand.trim() ||
      !model.trim() ||
      registrationSegments.some((segment) => !segment) ||
      !purchaseDate.trim()
    ) {
      setError("Complete all required fields.");
      return;
    }

    if (!/^[A-Z]{2} \d{2} [A-Z]{2} \d{4}$/.test(registration)) {
      setError("Enter registration in the format TS 02 QX 1234.");
      return;
    }

    const purchasedAt = parseDate(purchaseDate);
    if (!purchasedAt) {
      setError("Enter a valid purchase date in DD/MM/YYYY format.");
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (purchasedAt > today) {
      setError("Purchase date cannot be in the future.");
      return;
    }

    addVehicle({
      brand,
      name: `${brand.trim()} ${model.trim()}`,
      registration,
      purchaseDate: formatDate(purchasedAt),
      type,
    });
    router.back();
  };

  return (
    <VehicleActionLayout
      title="Add Vehicle"
      subtitle="Keep track of your vehicles"
      heroImage={VEHICLE_IMAGES[type]}
      buttonTitle="Add Vehicle"
      onSubmit={saveVehicle}
    >
      <View style={styles.sectionLabelRow}>
        <AppText style={styles.sectionLabel}>Vehicle Type</AppText>
        <AppText style={styles.requiredMarker}>*</AppText>
      </View>
      <View style={styles.typeOptions}>
        {VEHICLE_TYPES.map((vehicleType) => {
          const selected = type === vehicleType.id;
          const option = (
            <View style={styles.typeOptionContent}>
              <Image
                source={vehicleType.image}
                resizeMode="contain"
                style={styles.typeImage}
              />
              <AppText
                style={[
                  styles.typeText,
                  selected && styles.selectedTypeText,
                ]}
              >
                {vehicleType.id}
              </AppText>
            </View>
          );

          return (
            <Pressable
              key={vehicleType.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setType(vehicleType.id)}
              style={styles.typeOptionOuter}
            >
              {selected ? (
                <LinearGradient
                  colors={BRAND_GRADIENT_COLORS}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.selectedTypeBorder}
                >
                  <View style={styles.typeOption}>{option}</View>
                </LinearGradient>
              ) : (
                <View style={[styles.typeOption, styles.unselectedType]}>
                  {option}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <VehicleFormField
        label="Brand"
        required
        value={brand}
        onChangeText={(value) => {
          setBrand(value);
          setError("");
        }}
        placeholder="e.g. Maruti Suzuki"
        autoCapitalize="words"
      />
      <VehicleFormField
        label="Model"
        required
        value={model}
        onChangeText={(value) => {
          setModel(value);
          setError("");
        }}
        placeholder="e.g. Swift Dzire"
        autoCapitalize="words"
      />
      <VehicleRegistrationField
        segments={registrationSegments}
        onChangeSegment={(index, value) => {
          setRegistrationSegments((current) =>
            current.map((segment, segmentIndex) =>
              segmentIndex === index ? value : segment,
            ),
          );
          setError("");
        }}
      />
      <VehicleDateField
        label="Purchase Date"
        required
        value={purchaseDate}
        onChangeText={(value) => {
          setPurchaseDate(value);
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

export default AddVehicle;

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
  typeOptions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 15,
  },
  typeOptionOuter: {
    flex: 1,
  },
  selectedTypeBorder: {
    padding: 1.5,
    borderRadius: 13,
  },
  typeOption: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
  },
  unselectedType: {
    borderWidth: 1,
    borderColor: "#ECEAF2",
  },
  typeOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  typeImage: {
    width: 28,
    height: 23,
  },
  typeText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#595B68",
  },
  selectedTypeText: {
    color: "#5B35B5",
  },
  error: {
    marginTop: 1,
    marginBottom: 8,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
  },
});
