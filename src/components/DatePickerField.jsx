import { FONT_SIZE } from "../constants/typography";
import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import ArrowDownIcon from "../../assets/Icons/ArrowDown";
import AppText from "./AppText";
import ExpenseCalendar from "./ExpenseCalendar";

export const formatDate = (value) =>
  `${String(value.getDate()).padStart(2, "0")}/${String(
    value.getMonth() + 1,
  ).padStart(2, "0")}/${value.getFullYear()}`;

const DatePickerField = ({
  label,
  value,
  onChange,
  required = false,
  placeholder = "DD/MM/YYYY",
  accessibilityLabel,
  allowFuture = false,
  style,
}) => {
  const [calendarVisible, setCalendarVisible] = useState(false);

  return (
    <View style={[styles.field, style]}>
      <View style={styles.labelRow}>
        <AppText style={styles.fieldLabel}>{label}</AppText>
        {required ? <AppText style={styles.requiredMarker}>*</AppText> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel ?? `Choose ${label.toLowerCase()}`}${
          value ? `, ${formatDate(value)}` : ""
        }`}
        onPress={() => {
          Keyboard.dismiss();
          setCalendarVisible(true);
        }}
        style={styles.datePickerButton}
      >
        <AppText
          style={[styles.datePickerText, !value && styles.datePlaceholder]}
        >
          {value ? formatDate(value) : placeholder}
        </AppText>
        <ArrowDownIcon width={18} height={18} color="#666666" />
      </Pressable>

      {calendarVisible ? (
        <ExpenseCalendar
          value={value ?? new Date()}
          allowFuture={allowFuture}
          onChange={onChange}
          onClose={() => setCalendarVisible(false)}
        />
      ) : null}
    </View>
  );
};

export default DatePickerField;

const styles = StyleSheet.create({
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
  datePlaceholder: {
    color: "#9A9A9A",
  },
});
