import { FONT_SIZE } from "../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState, useSyncExternalStore } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import ArrowLeftIcon from "../../../assets/Icons/ArrowLeft";
import Tick02Icon from "../../../assets/Icons/Tick";
import Fuel from "../../../assets/images/Fuel_Pump_1.png";
import ListIcon from "../../../assets/images/List_Icon.png";
import RepairGear from "../../../assets/images/Repair_Gear_1.png";
import ServiceIcon from "../../../assets/images/service_Icon.png";
import AppText from "../../components/AppText";
import ExpenseCalendar from "../../components/ExpenseCalendar";
import GradientText, {
  BRAND_GRADIENT_COLORS,
} from "../../components/GradientText";
import { addExpenseActivity } from "../../services/homeDashboard";
import { getVehicles, subscribeToVehicles } from "../../services/vehicles";

const CATEGORIES = [
  {
    id: "fuel",
    label: "Fuel",
    description: "Petrol, Diesel, etc...",
    icon: Fuel,
  },
  {
    id: "service",
    label: "Service",
    description: "Oil Change, etc...",
    icon: ServiceIcon,
  },
  {
    id: "repair",
    label: "Repair",
    description: "Replacement, Fixes, etc...",
    icon: RepairGear,
  },
  {
    id: "other",
    label: "Others",
    description: "Parking, Wash, Accessories, etc...",
    icon: ListIcon,
  },
]

const FUEL_TYPES = ["Petrol", "Diesel", "CNG"]
const UNSELECTED_BORDER_COLORS = ["#EEEEEE", "#EEEEEE"]

const formatExpenseDate = (value) =>
  `${String(value.getDate()).padStart(2, "0")}/${String(
    value.getMonth() + 1,
  ).padStart(2, "0")}/${value.getFullYear()}`

const AddFuel = () => {
  const { vehicleId: requestedVehicleId, category: requestedCategory } =
    useLocalSearchParams();
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  )
  const [step, setStep] = useState(0)
  const [vehicle, setVehicle] = useState(() =>
    vehicles.find((item) => item.id === requestedVehicleId) ?? null,
  )
  const [category, setCategory] = useState(() =>
    CATEGORIES.find((item) => item.id === requestedCategory) ?? null,
  )
  const [name, setName] = useState("Petrol Fill-Up")
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(() => new Date())
  const [calendarVisible, setCalendarVisible] = useState(false)
  const [fuelType, setFuelType] = useState("Petrol")
  const [quantity, setQuantity] = useState("")
  const [odometer, setOdometer] = useState("")
  const [fullTank, setFullTank] = useState(false)
  const [notes, setNotes] = useState("")
  const [error, setError] = useState("")

  const canContinue =
    (step === 0 && vehicle !== null) || (step === 1 && category !== null)
  const unitPrice =
    Number(amount) > 0 && Number(quantity) > 0
      ? (Number(amount) / Number(quantity)).toFixed(2)
      : null
  const formScrollRef = useRef(null)

  // The form shrinks when the keyboard opens; bring the focused field into view.
  const scrollToFocusedInput = () => {
    const input = TextInput.State.currentlyFocusedInput()
    const content = formScrollRef.current?.getInnerViewRef()
    if (!input || !content) return

    input.measureLayout(content, (x, y) => {
      formScrollRef.current?.scrollTo({ y: Math.max(y - 60, 0) })
    })
  }

  const goBack = () => {
    if (step > 0) {
      setStep((currentStep) => currentStep - 1)
      return
    }

    router.back()
  }

  const saveExpense = () => {
    const parsedAmount = Number(amount)
    const parsedQuantity = quantity ? Number(quantity) : undefined
    const parsedOdometer = odometer ? Number(odometer) : undefined

    if (!name.trim()) {
      setError("Enter an expense name.")
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter an amount greater than zero.")
      return
    }
    if (
      parsedQuantity !== undefined &&
      (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0)
    ) {
      setError("Enter a valid quantity.")
      return
    }
    if (
      parsedOdometer !== undefined &&
      (!Number.isFinite(parsedOdometer) || parsedOdometer < 0)
    ) {
      setError("Enter a valid odometer reading.")
      return
    }

    const expenseDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    )
    if (Number.isNaN(expenseDate.getTime())) {
      setError("Select a valid expense date.")
      return
    }

    addExpenseActivity({
      amount: parsedAmount,
      vehicleName: vehicle.name,
      category: category.id,
      title: name.trim(),
      createdAt: expenseDate.toISOString(),
      liters: parsedQuantity,
      odometer: parsedOdometer,
      fuelType: category.id === "fuel" ? fuelType : undefined,
      fullTank: category.id === "fuel" ? fullTank : undefined,
      notes: notes.trim() || undefined,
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
          onPress={goBack}
          style={styles.backButton}
        >
          <ArrowLeftIcon width={24} height={24} color="#161616" />
        </Pressable>
        <AppText style={styles.headerTitle}>Add Expense</AppText>
        <View style={styles.headerSpacer} />
      </View>

      {step === 0 ? (
        <View style={styles.stepContent}>
          <ScrollView
            contentContainerStyle={styles.vehicleContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headingRow}>
              <AppText style={styles.heading}>
                Select <GradientText text="Vehicle" style={styles.heading} />
              </AppText>
            </View>

            <View style={styles.vehicleList}>
              {vehicles.map((item) => {
                const selected = vehicle?.id === item.id

                return (
                  <LinearGradient
                    key={item.id}
                    colors={
                      selected
                        ? BRAND_GRADIENT_COLORS
                        : UNSELECTED_BORDER_COLORS
                    }
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.vehicleOptionBorder}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setVehicle(item)}
                      style={styles.vehicleOption}
                    >
                      <View style={styles.vehicleImageBox}>
                        <Image
                          source={item.image}
                          style={styles.vehicleImage}
                        />
                      </View>
                      <View style={styles.vehicleText}>
                        <AppText style={styles.vehicleType}>
                          {item.type}
                        </AppText>
                        <AppText style={styles.vehicleName}>
                          {item.name}
                        </AppText>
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
          </ScrollView>

          <FooterButton
            label="Next"
            disabled={!canContinue}
            onPress={() => setStep(1)}
          />
        </View>
      ) : step === 1 ? (
        <View style={styles.stepContent}>
          <ScrollView
            contentContainerStyle={styles.categoryContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headingRow}>
              <AppText style={styles.heading}>
                Select <GradientText text="Category" style={styles.heading} />
              </AppText>
            </View>
            <AppText style={styles.selectedVehicleSubtitle}>
              for{" "}
              <AppText style={styles.selectedVehicleSubtitleVechileName}>
                {vehicle.name}
              </AppText>
            </AppText>

            <View style={styles.categoryGrid}>
              {CATEGORIES.map((item) => {
                const selected = category?.id === item.id

                return (
                  <LinearGradient
                    key={item.id}
                    colors={
                      selected
                        ? BRAND_GRADIENT_COLORS
                        : UNSELECTED_BORDER_COLORS
                    }
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.categoryOptionBorder}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setCategory(item)
                        setName(
                          item.id === "fuel"
                            ? "Petrol Fill-Up"
                            : `${item.label} Expense`,
                        )
                      }}
                      style={styles.categoryOption}
                    >
                      <Image source={item.icon} style={styles.categoryImage} />
                      <AppText style={styles.categoryLabel}>
                        {item.label}
                      </AppText>
                      <AppText style={styles.categoryDescription}>
                        {item.description}
                      </AppText>
                      {selected ? (
                        <LinearGradient
                          colors={BRAND_GRADIENT_COLORS}
                          start={{ x: 0, y: 0.5 }}
                          end={{ x: 1, y: 0.5 }}
                          style={styles.categoryCheck}
                        >
                          <Tick02Icon width={20} height={20} strokeWidth={3} />
                        </LinearGradient>
                      ) : null}
                    </Pressable>
                  </LinearGradient>
                )
              })}
            </View>
          </ScrollView>

          <FooterButton
            label="Next"
            disabled={!canContinue}
            onPress={() => setStep(2)}
          />
        </View>
      ) : (
        <KeyboardAvoidingView behavior="padding" style={styles.stepContent}>
          <ScrollView
            ref={formScrollRef}
            onLayout={scrollToFocusedInput}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <GradientText text="Expense Details" style={styles.sectionTitle} />
            <View style={styles.field}>
              <AppText style={[styles.fieldLabel, styles.fieldName]}>
                Name
              </AppText>
              <TextInput
                accessibilityLabel="Expense name"
                onChangeText={(value) => {
                  setName(value)
                  setError("")
                }}
                style={styles.input}
                value={name}
              />
            </View>

            <View style={[styles.twoColumnRowAmountPaid, styles.twoColumnRow]}>
              <Field label="Amount Paid (₹)" style={styles.column}>
                <TextInput
                  accessibilityLabel="Amount paid in rupees"
                  keyboardType="decimal-pad"
                  onChangeText={(value) => {
                    setAmount(value)
                    setError("")
                  }}
                  placeholder="0"
                  style={styles.input}
                  value={amount}
                />
              </Field>
              <Field label="Date" style={styles.column}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Choose expense date, ${formatExpenseDate(date)}`}
                  onPress={() => {
                    Keyboard.dismiss()
                    setCalendarVisible(true)
                    setError("")
                  }}
                  style={styles.datePickerButton}
                >
                  <AppText style={styles.datePickerText}>
                    {formatExpenseDate(date)}
                  </AppText>
                  <AppText style={styles.datePickerChevron}>▾</AppText>
                </Pressable>
              </Field>
            </View>

            {category.id === "fuel" ? (
              <>
                <GradientText
                  text="Fuel Details"
                  style={[styles.sectionTitle, styles.fuelSectionTitle]}
                />
                <AppText style={styles.fieldLabel}>Type</AppText>
                <View style={styles.radioRow}>
                  {FUEL_TYPES.map((type) => (
                    <Pressable
                      key={type}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: fuelType === type }}
                      onPress={() => setFuelType(type)}
                      style={styles.radioOption}
                    >
                      <View style={styles.radioOuter}>
                        {fuelType === type ? (
                          <LinearGradient
                            colors={BRAND_GRADIENT_COLORS}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={styles.radioInner}
                          />
                        ) : null}
                      </View>
                      <AppText style={styles.radioLabel}>{type}</AppText>
                    </Pressable>
                  ))}
                </View>

                <View
                  style={[styles.twoColumnRowQuantity, styles.twoColumnRow]}
                >
                  <Field label="Quantity (L)" style={styles.column}>
                    <TextInput
                      accessibilityLabel="Fuel quantity in liters"
                      keyboardType="decimal-pad"
                      onChangeText={(value) => {
                        setQuantity(value)
                        setError("")
                      }}
                      placeholder="0"
                      style={styles.input}
                      value={quantity}
                    />
                  </Field>
                  <Field label="Odometer (Km)" style={styles.column}>
                    <TextInput
                      accessibilityLabel="Odometer reading in kilometers"
                      keyboardType="number-pad"
                      onChangeText={(value) => {
                        setOdometer(value)
                        setError("")
                      }}
                      placeholder="0"
                      style={styles.input}
                      value={odometer}
                    />
                  </Field>
                </View>

                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: fullTank }}
                  onPress={() => setFullTank((checked) => !checked)}
                  style={styles.checkboxOption}
                >
                  <View
                    style={[
                      styles.checkbox,
                      fullTank && styles.checkboxChecked,
                    ]}
                  >
                    {fullTank ? (
                      <LinearGradient
                        colors={BRAND_GRADIENT_COLORS}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={styles.checkboxFill}
                      >
                        <Tick02Icon width={25} height={25} strokeWidth={3} />
                      </LinearGradient>
                    ) : null}
                  </View>
                  <AppText style={styles.checkboxLabel}>Full Tank</AppText>
                </Pressable>

                <View style={styles.priceCard}>
                  <AppText style={styles.priceCaption}>
                    Calculated Price Per Litre
                  </AppText>
                  <AppText style={styles.priceValue}>
                    {unitPrice ? `₹${unitPrice}` : "—"}
                  </AppText>
                </View>
              </>
            ) : null}

            <Field label="Notes (Optional)">
              <TextInput
                accessibilityLabel="Expense notes"
                multiline
                numberOfLines={3}
                placeholder=""
                onChangeText={setNotes}
                style={[styles.input, styles.notesInput]}
                value={notes}
              />
            </Field>
            {error ? <AppText style={styles.error}>{error}</AppText> : null}
          </ScrollView>

          <FooterButton label="Save Expense" onPress={saveExpense} />
        </KeyboardAvoidingView>
      )}
      {calendarVisible ? (
        <ExpenseCalendar
          value={date}
          onChange={(day) => {
            setDate(day)
            setError("")
          }}
          onClose={() => setCalendarVisible(false)}
        />
      ) : null}
    </View>
  )
}

const Field = ({ label, children, style }) => (
  <View style={[styles.field, style]}>
    <AppText style={styles.fieldLabel}>{label}</AppText>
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

export default AddFuel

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
  vehicleContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 22,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 10,
    marginLeft: 5,
  },
  heading: {
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "600",
    color: "#242424",
  },
  vehicleList: {
    gap: 8,
    marginTop: 14,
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
  categoryContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 15,
  },
  selectedVehicleSubtitle: {
    marginTop: 1,
    fontSize: FONT_SIZE.body,
    fweight: 400,
    lineHeight: 18,
    color: "#595959",
    marginLeft: 5,
  },
  selectedVehicleSubtitleVechileName: {
    fontWeight: 600,
    color: "black",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 28,
  },
  categoryOption: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
  },
  categoryOptionBorder: {
    width: "48.5%",
    padding: 2,
    borderRadius: 10,
  },
  categoryImage: {
    width: 45,
    height: 45,
    resizeMode: "contain",
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: FONT_SIZE.title,
    fontWeight: "500",
    lineHeight: 25,
    color: "#333333",
  },
  categoryDescription: {
    marginTop: 2,
    textAlign: "center",
    fontSize: FONT_SIZE.body,
    lineHeight: 18,
    color: "#666666",
  },
  categoryCheck: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 16,
  },
  formContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    marginHorizontal: 5,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: FONT_SIZE.section,
    lineHeight: 20,
    fontWeight: "600",
    color: "#7135D0",
  },
  fuelSectionTitle: {
    marginTop: 14,
    marginBottom: 12,
    color: "#0CA88D",
  },
  field: {
    marginBottom: 30,
  },
  fieldLabel: {
    marginBottom: 5,
    fontSize: FONT_SIZE.title,
    lineHeight: 20,
    color: "#555555",
  },
  fieldName: {
    fontSize: FONT_SIZE.title,
    marginLeft: 2,
    marginTop: 8,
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
  datePickerButton: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
  },
  datePickerText: {
    fontSize: FONT_SIZE.action,
    color: "#222222",
  },
  datePickerChevron: {
    fontSize: FONT_SIZE.title,
    color: "#666666",
  },
  twoColumnRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  twoColumnRowQuantity: {
    marginTop: 15,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 6,
    marginBottom: 12,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioOuter: {
    width: 25,
    height: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
    borderWidth: 1,
    borderColor: "#BDBDBD",
    borderRadius: 50,
  },
  radioInner: {
    width: 18,
    height: 18,
    borderRadius: 25,
  },
  radioLabel: {
    fontSize: FONT_SIZE.body,
    fontWeight: 500,
    lineHeight: 16,
    color: "#070707",
    marginHorizontal: 3,
    marginRight: 6,
  },
  checkboxOption: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    marginTop: -4,
    marginBottom: 12,
  },
  checkbox: {
    width: 25,
    height: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 5,
    borderWidth: 1,
    borderColor: "#DADADA",
    borderRadius: 4,
    overflow: "hidden",
  },
  checkboxFill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxLabel: {
    fontSize: FONT_SIZE.title,
    fontWeight: 500,
    lineHeight: 16,
    color: "#000000",
  },
  priceCard: {
    width: "100%",
    height: 90,
    justifyContent: "center",
    paddingHorizontal: 12,
    gap: 6,
    marginBottom: 14,
    borderWidth: 1,
    borderRadius: 16,
    borderColor: "#F4D889",
    backgroundColor: "#FFF7DE",
  },
  priceCaption: {
    fontSize: FONT_SIZE.secondary,
    lineHeight: 18,
    fontWeight: "500",
    color: "#B58B30",
  },
  priceValue: {
    fontSize: FONT_SIZE.display,
    lineHeight: 40,
    fontWeight: "700",
    color: "#333333",
  },
  notesInput: {
    minHeight: 62,
    textAlignVertical: "top",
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
