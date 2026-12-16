import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState, useSyncExternalStore } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import ArrowLeftIcon from "../../../assets/Icons/ArrowLeft";
import Tick02Icon from "../../../assets/Icons/Tick";
import AppText from "../../components/AppText";
import DatePickerField from "../../components/DatePickerField";
import GradientText, {
  BRAND_GRADIENT_COLORS,
} from "../../components/GradientText";
import { FONT_SIZE } from "../../constants/typography";
import { addOdometerActivity } from "../../services/homeDashboard";
import {
  getVehicles,
  subscribeToVehicles,
  updateVehicleOdometer,
} from "../../services/vehicles";

const MAX_ODOMETER_KM = 9_999_999
const UNSELECTED_BORDER_COLORS = ["#EEEEEE", "#EEEEEE"]

const UpdateKm = () => {
  const { vehicleId: routeVehicleId } = useLocalSearchParams()
  const requestedVehicleId = Array.isArray(routeVehicleId)
    ? routeVehicleId[0]
    : routeVehicleId
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  )
  const initialVehicle =
    vehicles.find((vehicle) => vehicle.id === requestedVehicleId) ??
    vehicles[0] ??
    null
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    initialVehicle?.id ?? null,
  )
  const [odometer, setOdometer] = useState(() =>
    initialVehicle?.odometerKm == null ? "" : String(initialVehicle.odometerKm),
  )
  const [date, setDate] = useState(() => new Date())
  const [error, setError] = useState("")
  const formScrollRef = useRef(null)
  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === selectedVehicleId,
  )

  // The form shrinks when the keyboard opens; bring the focused field into view.
  const scrollToFocusedInput = () => {
    const input = TextInput.State.currentlyFocusedInput()
    const content = formScrollRef.current?.getInnerViewRef()
    if (!input || !content) return

    input.measureLayout(content, (x, y) => {
      formScrollRef.current?.scrollTo({ y: Math.max(y - 60, 0) })
    })
  }

  const selectVehicle = (id) => {
    const vehicle = vehicles.find((item) => item.id === id)
    setSelectedVehicleId(id)
    setOdometer(vehicle?.odometerKm == null ? "" : String(vehicle.odometerKm))
    setError("")
  }

  const saveOdometer = () => {
    const reading = Number(odometer)
    if (!selectedVehicle) {
      setError("Select a vehicle.")
      return
    }
    if (!odometer.trim() || !Number.isInteger(reading) || reading < 0) {
      setError("Enter a valid whole-number odometer reading.")
      return
    }
    if (reading > MAX_ODOMETER_KM) {
      setError("Odometer reading cannot exceed 9,999,999 km.")
      return
    }

    const loggedAt = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    )

    updateVehicleOdometer(selectedVehicle.id, reading)
    addOdometerActivity({
      vehicleName: selectedVehicle.name,
      odometer: reading,
      createdAt: loggedAt.toISOString(),
    })
    router.back()
  }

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
          <ArrowLeftIcon width={24} height={24} color="#161616" />
        </Pressable>
        <AppText style={styles.headerTitle}>Update KM</AppText>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView behavior="padding" style={styles.stepContent}>
        <ScrollView
          ref={formScrollRef}
          onLayout={scrollToFocusedInput}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppText style={styles.heading}>
            Select <GradientText text="Vehicle" style={styles.heading} />
          </AppText>
          <View style={styles.vehicleList}>
            {vehicles.map((item) => {
              const selected = selectedVehicleId === item.id

              return (
                <LinearGradient
                  key={item.id}
                  colors={
                    selected ? BRAND_GRADIENT_COLORS : UNSELECTED_BORDER_COLORS
                  }
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.vehicleOptionBorder}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => selectVehicle(item.id)}
                    style={styles.vehicleOption}
                  >
                    <View style={styles.vehicleImageBox}>
                      <Image source={item.image} style={styles.vehicleImage} />
                    </View>
                    <View style={styles.vehicleText}>
                      <AppText style={styles.vehicleType}>{item.type}</AppText>
                      <AppText style={styles.vehicleName}>{item.name}</AppText>
                    </View>
                    {selected ? (
                      <LinearGradient
                        colors={BRAND_GRADIENT_COLORS}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={styles.selectedCheck}
                      >
                        <Tick02Icon width={24} height={24} strokeWidth={3} />
                      </LinearGradient>
                    ) : null}
                  </Pressable>
                </LinearGradient>
              )
            })}
          </View>

          <GradientText text="Odometer Details" style={styles.heading} />

          <View style={styles.twoColumnRow}>
            <Field label="Current KM" required style={styles.column}>
              <TextInput
                accessibilityLabel="Current odometer reading in kilometers"
                keyboardType="number-pad"
                maxLength={7}
                onChangeText={(value) => {
                  setOdometer(value.replace(/[^\d]/g, "").slice(0, 7))
                  setError("")
                }}
                placeholder="0"
                placeholderTextColor="#9A9A9A"
                style={styles.input}
                value={odometer}
              />
            </Field>
            <DatePickerField
              label="Date"
              required
              value={date}
              accessibilityLabel="Choose date"
              onChange={(day) => {
                setDate(day)
                setError("")
              }}
              style={styles.column}
            />
          </View>

          {error ? <AppText style={styles.error}>{error}</AppText> : null}
        </ScrollView>

        <FooterButton
          label="Update KM"
          disabled={!selectedVehicle}
          onPress={saveOdometer}
        />
      </KeyboardAvoidingView>
    </View>
  )
}

const Field = ({ label, required = false, children, style }) => (
  <View style={[styles.field, style]}>
    <View style={styles.labelRow}>
      <AppText style={styles.fieldLabel}>{label}</AppText>
      {required ? <AppText style={styles.requiredMarker}>*</AppText> : null}
    </View>
    {children}
  </View>
)

const FooterButton = ({ label, disabled = false, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={styles.footerButton}
  >
    {disabled ? (
      <View style={[styles.buttonGradient, styles.disabledButton]}>
        <AppText style={styles.buttonText}>{label}</AppText>
      </View>
    ) : (
      <LinearGradient
        colors={["#0CA88D", "#2779B6", "#7B20C9"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.buttonGradient}
      >
        <AppText style={styles.buttonText}>{label}</AppText>
      </LinearGradient>
    )}
  </Pressable>
)

export default UpdateKm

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
  headerTitle: {
    fontSize: FONT_SIZE.section,
    lineHeight: 34,
    fontWeight: "600",
    color: "#161616",
    marginTop: 10,
  },
  headerSpacer: {
    width: 36,
  },
  stepContent: {
    flex: 1,
  },
  heading: {
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "600",
    color: "#242424",
    paddingBottom: 10,
  },
  formContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    marginHorizontal: 5,
  },
  field: {
    marginBottom: 30,
  },
  labelRow: {
    flexDirection: "row",
  },
  fieldLabel: {
    marginBottom: 5,
    fontSize: FONT_SIZE.title,
    lineHeight: 20,
    color: "#555555",
  },
  requiredMarker: {
    marginLeft: 3,
    fontSize: FONT_SIZE.title,
    lineHeight: 20,
    fontWeight: "700",
    color: "#B42318",
  },
  input: {
    marginTop: 5,
    minHeight: 42,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 7,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: FONT_SIZE.action,
    color: "#222222",
    fontWeight: 400,
  },
  twoColumnRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  vehicleList: {
    gap: 8,
    marginBottom: 30,
  },
  vehicleOption: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  vehicleOptionBorder: {
    minHeight: 58,
    padding: 2,
    borderRadius: 10,
  },
  vehicleImageBox: {
    backgroundColor: "#E2E9F8",
    borderRadius: 50,
    width: 55,
    height: 55,
    justifyContent: "center",
  },
  vehicleImage: {
    width: 43,
    height: 43,
    resizeMode: "contain",
    marginLeft: 5,
  },
  vehicleText: {
    flex: 1,
    marginLeft: 15,
  },
  vehicleType: {
    fontSize: FONT_SIZE.body,
    fontWeight: 500,
    color: "#333333",
  },
  vehicleName: {
    fontSize: FONT_SIZE.title,
    fontWeight: 500,
    lineHeight: 22,
    color: "#777777",
  },
  selectedCheck: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 40,
  },
  error: {
    marginBottom: 8,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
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
    fontSize: FONT_SIZE.section,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
})
