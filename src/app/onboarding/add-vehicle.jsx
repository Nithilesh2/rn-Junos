import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import AppText from "../../components/AppText";
import { addVehicle } from "../../services/vehicles";

const VEHICLE_TYPES = ["Bike", "Scooter", "Car"];

const AddVehicle = () => {
  const [type, setType] = useState(VEHICLE_TYPES[0]);
  const [name, setName] = useState("");

  const saveVehicle = () => {
    if (!name.trim()) return;

    addVehicle({ name, type });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={12}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <AppText style={styles.backIcon}>‹</AppText>
        </Pressable>
        <AppText style={styles.headerTitle}>Add Vehicle</AppText>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <AppText style={styles.heading}>Vehicle Details</AppText>
        <AppText style={styles.label}>Vehicle Type</AppText>
        <View style={styles.typeOptions}>
          {VEHICLE_TYPES.map((vehicleType) => {
            const selected = type === vehicleType;

            return (
              <Pressable
                key={vehicleType}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setType(vehicleType)}
                style={[
                  styles.typeOption,
                  selected && styles.selectedTypeOption,
                ]}
              >
                <AppText
                  style={[
                    styles.typeOptionText,
                    selected && styles.selectedTypeText,
                  ]}
                >
                  {vehicleType}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <AppText style={styles.label}>Make and Model</AppText>
        <TextInput
          accessibilityLabel="Vehicle make and model"
          onChangeText={setName}
          placeholder="e.g. Honda Activa 5G"
          placeholderTextColor="#999999"
          style={styles.input}
          value={name}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !name.trim() }}
        disabled={!name.trim()}
        onPress={saveVehicle}
        style={styles.footerButton}
      >
        {name.trim() ? (
          <LinearGradient
            colors={["#0CA88D", "#2779B6", "#7B20C9"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.buttonGradient}
          >
            <AppText style={styles.buttonText}>Save Vehicle</AppText>
          </LinearGradient>
        ) : (
          <View style={[styles.buttonGradient, styles.disabledButton]}>
            <AppText style={styles.buttonText}>Save Vehicle</AppText>
          </View>
        )}
      </Pressable>
    </View>
  );
};

export default AddVehicle;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  backButton: {
    width: 36,
    height: 40,
    justifyContent: "center",
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 38,
    color: "#161616",
  },
  headerTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    color: "#161616",
  },
  headerSpacer: {
    width: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 22,
  },
  heading: {
    marginBottom: 24,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    color: "#222222",
  },
  label: {
    marginBottom: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
    color: "#444444",
  },
  typeOptions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  typeOption: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
  },
  selectedTypeOption: {
    borderColor: "#0CA88D",
    backgroundColor: "#E9F8F4",
  },
  typeOptionText: {
    fontSize: 13,
    color: "#555555",
  },
  selectedTypeText: {
    fontWeight: "600",
    color: "#087A67",
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 9,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    color: "#222222",
  },
  footerButton: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 18,
    borderRadius: 24,
    overflow: "hidden",
  },
  buttonGradient: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  disabledButton: {
    backgroundColor: "#D6D6D6",
  },
  buttonText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
