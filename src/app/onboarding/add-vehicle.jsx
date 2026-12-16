import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef, useState } from "react";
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
import DatePickerField, { formatDate } from "../../components/DatePickerField";
import GradientText, {
  BRAND_GRADIENT_COLORS,
} from "../../components/GradientText";
import { FONT_SIZE } from "../../constants/typography";
import { addVehicle } from "../../services/vehicles";

const VEHICLE_TYPES = [
  { id: "Car", image: require("../../../assets/images/car.png") },
  { id: "Bike", image: require("../../../assets/images/bike.png") },
  { id: "Scooter", image: require("../../../assets/images/scooty.png") },
]

const UNSELECTED_BORDER_COLORS = ["#EEEEEE", "#EEEEEE"]

const REGISTRATION_SEGMENTS = [
  {
    maxLength: 2,
    pattern: /[^A-Z]/g,
    keyboardType: "default",
    placeholder: "TS",
  },
  {
    maxLength: 2,
    pattern: /[^0-9]/g,
    keyboardType: "number-pad",
    placeholder: "02",
  },
  {
    maxLength: 2,
    pattern: /[^A-Z]/g,
    keyboardType: "default",
    placeholder: "QX",
  },
  {
    maxLength: 4,
    pattern: /[^0-9]/g,
    keyboardType: "number-pad",
    placeholder: "1234",
  },
]

const AddVehicle = () => {
  const [type, setType] = useState(null)
  const [brand, setBrand] = useState("")
  const [model, setModel] = useState("")
  const [registrationSegments, setRegistrationSegments] = useState([
    "",
    "",
    "",
    "",
  ])
  const [purchaseDate, setPurchaseDate] = useState(null)
  const [error, setError] = useState("")
  const segmentRefs = useRef([])
  const formScrollRef = useRef(null)
  const registration = registrationSegments.join(" ")

  // The form shrinks when the keyboard opens; bring the focused field into view.
  const scrollToFocusedInput = () => {
    const input = TextInput.State.currentlyFocusedInput()
    const content = formScrollRef.current?.getInnerViewRef()
    if (!input || !content) return

    input.measureLayout(content, (x, y) => {
      formScrollRef.current?.scrollTo({ y: Math.max(y - 60, 0) })
    })
  }

  const changeSegment = (index, rawValue) => {
    const config = REGISTRATION_SEGMENTS[index]

    // Series has 1 or 2 letters: typing a digit there moves on to the number.
    if (index === 2 && /\d$/.test(rawValue) && registrationSegments[2]) {
      const digit = rawValue.slice(-1)
      setRegistrationSegments((current) =>
        current.map((segment, i) => (i === 3 ? digit : segment)),
      )
      setError("")
      segmentRefs.current[3]?.focus()
      return
    }

    const value = rawValue
      .toUpperCase()
      .replace(config.pattern, "")
      .slice(0, config.maxLength)

    setRegistrationSegments((current) =>
      current.map((segment, i) => (i === index ? value : segment)),
    )
    setError("")

    if (value.length === config.maxLength && index < 3) {
      segmentRefs.current[index + 1]?.focus()
    }
  }

  const handleSegmentKeyPress = (index, key) => {
    if (key === "Backspace" && !registrationSegments[index] && index > 0) {
      segmentRefs.current[index - 1]?.focus()
    }
  }

  const saveVehicle = () => {
    if (
      !type ||
      !brand.trim() ||
      !model.trim() ||
      registrationSegments.some((segment) => !segment) ||
      !purchaseDate
    ) {
      setError("Complete all required fields.")
      return
    }

    if (!/^[A-Z]{2} \d{2} [A-Z]{1,2} \d{4}$/.test(registration)) {
      setError("Enter registration like TS 02 QX 1234 or TS 08 Q 0123.")
      return
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (purchaseDate > today) {
      setError("Purchase date cannot be in the future.")
      return
    }

    addVehicle({
      brand,
      name: `${brand.trim()} ${model.trim()}`,
      registration,
      purchaseDate: formatDate(purchaseDate),
      type,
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
        <AppText style={styles.headerTitle}>Add Vehicle</AppText>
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
          {/* Vehicle type */}
          <AppText style={styles.heading}>
            Select <GradientText text="Vehicle Type" style={styles.heading} />
          </AppText>
          <View style={styles.vehicleList}>
            {VEHICLE_TYPES.map((item) => {
              const selected = type === item.id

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
                    onPress={() => {
                      setType(item.id)
                      setError("")
                    }}
                    style={styles.vehicleOption}
                  >
                    {selected ? (
                      <LinearGradient
                        colors={BRAND_GRADIENT_COLORS}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={styles.selectedCheck}
                      >
                        <Tick02Icon width={16} height={16} strokeWidth={3} />
                      </LinearGradient>
                    ) : null}
                    <View style={styles.vehicleImageBox}>
                      <Image source={item.image} style={styles.vehicleImage} />
                    </View>
                    <AppText style={styles.vehicleName}>{item.id}</AppText>
                  </Pressable>
                </LinearGradient>
              )
            })}
          </View>

          {/* Vehicle info */}
          <GradientText text="Vehicle Info" style={styles.heading} />

          <Field label="Brand" required>
            <TextInput
              accessibilityLabel="Vehicle brand"
              autoCapitalize="words"
              onChangeText={(value) => {
                setBrand(value)
                setError("")
              }}
              placeholder="e.g. Maruti Suzuki"
              placeholderTextColor="#9A9A9A"
              style={styles.input}
              value={brand}
            />
          </Field>

          <Field label="Model" required>
            <TextInput
              accessibilityLabel="Vehicle model"
              autoCapitalize="words"
              onChangeText={(value) => {
                setModel(value)
                setError("")
              }}
              placeholder="e.g. Swift Dzire"
              placeholderTextColor="#9A9A9A"
              style={styles.input}
              value={model}
            />
          </Field>

          {/* Registration */}
          <Field label="Registration Number" required>
            <View style={styles.plate}>
              <View style={styles.plateStrip}>
                <View style={styles.flag}>
                  <View style={styles.flagSaffron} />
                  <View style={styles.flagWhite}>
                    <View style={styles.flagChakra} />
                  </View>
                  <View style={styles.flagGreen} />
                </View>
                <AppText style={styles.plateStripText}>IND</AppText>
              </View>
              <View style={styles.registrationRow}>
                {REGISTRATION_SEGMENTS.map((config, index) => (
                  <TextInput
                    key={index}
                    ref={(node) => {
                      segmentRefs.current[index] = node
                    }}
                    accessibilityLabel={`Registration part ${index + 1}`}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    keyboardType={config.keyboardType}
                    maxLength={config.maxLength}
                    onChangeText={(value) => changeSegment(index, value)}
                    onKeyPress={({ nativeEvent }) =>
                      handleSegmentKeyPress(index, nativeEvent.key)
                    }
                    placeholder={config.placeholder}
                    placeholderTextColor="#B8B8B8"
                    style={[
                      styles.registrationInput,
                      index === 3 && styles.registrationInputWide,
                    ]}
                    textAlign="center"
                    value={registrationSegments[index]}
                  />
                ))}
              </View>
            </View>
            <AppText style={styles.hint}>
              Format: TS 02 QX 1234 (series can be 1 or 2 letters)
            </AppText>
          </Field>

          {/* Purchase date */}
          <DatePickerField
            label="Purchase Date"
            required
            value={purchaseDate}
            accessibilityLabel="Choose purchase date"
            style={styles.field}
            onChange={(day) => {
              setPurchaseDate(day)
              setError("")
            }}
          />

          {error ? <AppText style={styles.error}>{error}</AppText> : null}
        </ScrollView>

        <FooterButton label="Add Vehicle" onPress={saveVehicle} />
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

export default AddVehicle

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
  formContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    marginHorizontal: 5,
  },
  heading: {
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "600",
    color: "#242424",
    paddingBottom: 10,
  },

  /* Fields */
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

  /* Vehicle type options */
  vehicleList: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 30,
  },
  vehicleOptionBorder: {
    flex: 1,
    padding: 2,
    borderRadius: 12,
  },
  vehicleOption: {
    minHeight: 104,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  vehicleImageBox: {
    backgroundColor: "#E2E9F8",
    borderRadius: 50,
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  vehicleImage: {
    width: 38,
    height: 30,
    resizeMode: "contain",
  },
  vehicleName: {
    fontSize: FONT_SIZE.body,
    fontWeight: 600,
    color: "#333333",
  },
  selectedCheck: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },

  /* Registration plate */
  plate: {
    marginTop: 5,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "stretch",
    borderWidth: 1.5,
    borderColor: "#161616",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  plateStrip: {
    width: 34,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#1D4ED8",
  },
  plateStripText: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  /* Indian flag */
  flag: {
    width: 24,
    height: 16,
    borderRadius: 2,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#D0D0D0",
  },
  flagSaffron: {
    flex: 1,
    backgroundColor: "#FF9933",
  },
  flagWhite: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  flagChakra: {
    width: 5,
    height: 5,
    borderRadius: 3,
    borderWidth: 0.8,
    borderColor: "#000080",
  },
  flagGreen: {
    flex: 1,
    backgroundColor: "#138808",
  },
  registrationRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  registrationInput: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 2,
    paddingVertical: 6,
    borderWidth: 0,
    borderBottomWidth: 1.5,
    borderBottomColor: "#DADADA",
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: FONT_SIZE.action,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#161616",
  },
  registrationInputWide: {
    flex: 2,
  },
  hint: {
    marginTop: 8,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#8A8D98",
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
