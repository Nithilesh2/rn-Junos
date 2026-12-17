import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { FONT_SIZE } from "../constants/typography";
import ArrowDownIcon from "../../assets/Icons/ArrowDown";
import AppText from "./AppText";
import { BRAND_GRADIENT_COLORS } from "./GradientText";

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"]
const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Date(2020, index, 1).toLocaleDateString("en-US", { month: "long" }),
)
const MIN_YEAR = 1900
const MAX_FUTURE_YEARS = 20

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const isSameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime()

// Always 6 weeks, so the card never changes height between months.
const getWeeks = (month) => {
  const year = month.getFullYear()
  const index = month.getMonth()
  const offset = new Date(year, index, 1).getDay()

  return Array.from({ length: 6 }, (_, week) =>
    Array.from(
      { length: 7 },
      (_, day) => new Date(year, index, week * 7 + day - offset + 1),
    ),
  )
}

const GradientFill = ({ diagonal = false }) => (
  <LinearGradient
    colors={BRAND_GRADIENT_COLORS}
    start={{ x: 0, y: diagonal ? 0 : 0.5 }}
    end={{ x: 1, y: diagonal ? 1 : 0.5 }}
    style={StyleSheet.absoluteFill}
  />
)

// Render only while open, so it starts on the selected date's month each time.
const ExpenseCalendar = ({ value, onChange, onClose, allowFuture = false }) => {
  const [month, setMonth] = useState(
    () => new Date(value.getFullYear(), value.getMonth(), 1),
  )
  const [draft, setDraft] = useState(() => startOfDay(value))
  const [mode, setMode] = useState("day")

  const { height } = useWindowDimensions()
  // 0 = closed, 1 = open. Drives both the backdrop and the sheet.
  const [progress] = useState(() => new Animated.Value(0))

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [progress])

  // Slide out first, then let the parent unmount the modal.
  const close = (afterClose) => {
    Animated.timing(progress, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose()
    })
  }

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  })

  const today = startOfDay(new Date())
  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  )
  const isCurrentMonth =
    month.getFullYear() === today.getFullYear() &&
    month.getMonth() === today.getMonth()
  const maxYear = today.getFullYear() + (allowFuture ? MAX_FUTURE_YEARS : 0)
  const years = Array.from(
    { length: maxYear - MIN_YEAR + 1 },
    (_, index) => maxYear - index,
  )
  const yearRows = Array.from(
    { length: Math.ceil(years.length / 4) },
    (_, index) => years.slice(index * 4, index * 4 + 4),
  )
  const monthRows = Array.from({ length: 4 }, (_, row) =>
    MONTHS.slice(row * 3, row * 3 + 3),
  )

  const shiftMonth = (step) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1))

  const selectYear = (year) => {
    // Keep past-only calendars from landing on a future month in the current year.
    const monthIndex =
      !allowFuture && year === today.getFullYear()
        ? Math.min(month.getMonth(), today.getMonth())
        : month.getMonth()
    setMonth(new Date(year, monthIndex, 1))
    setMode("month")
  }

  const selectMonth = (monthIndex) => {
    setMonth(new Date(month.getFullYear(), monthIndex, 1))
    setMode("day")
  }

  const pickShortcut = (day) => {
    setDraft(day)
    setMonth(new Date(day.getFullYear(), day.getMonth(), 1))
  }

  const confirm = () => {
    onChange(draft)
    close()
  }

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close calendar"
            hitSlop={10}
            onPress={close}
            style={styles.closeButton}
          ></Pressable>
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          style={[styles.sheet, { transform: [{ translateY }] }]}
        >
          <View style={styles.handle} />

          {/* Title row */}
          <View style={styles.titleRow}>
            <View>
              <AppText style={styles.title}>Select Date</AppText>
              <AppText style={styles.subtitle}>
                {draft.toLocaleDateString("en-US", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close calendar"
              hitSlop={10}
              onPress={close}
              style={styles.closeButton}
            >
              <AppText style={styles.closeText}>×</AppText>
            </Pressable>
          </View>

          {/* Shortcuts */}
          <View style={styles.chips}>
            {[
              ["Today", today],
              ...(!allowFuture ? [["Yesterday", yesterday]] : []),
            ].map(([label, day]) => {
              const active = isSameDay(day, draft)

              return (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => pickShortcut(day)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  {active ? <GradientFill /> : null}
                  <AppText
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {label}
                  </AppText>
                </Pressable>
              )
            })}
          </View>

          {/* Calendar card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              {mode === "day" ? (
                <>
                  <View style={styles.dateSelectors}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Choose year, ${month.getFullYear()}`}
                      onPress={() => setMode("year")}
                      style={styles.dateSelector}
                    >
                      <GradientFill />
                      <AppText style={styles.selectorText2}>
                        {month.getFullYear()}
                      </AppText>
                      <ArrowDownIcon width={16} height={16} color="#FFFFFF" />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Choose month, ${MONTHS[month.getMonth()]}`}
                      onPress={() => setMode("month")}
                      style={styles.dateSelector}
                    >
                      <GradientFill />
                      <AppText style={styles.selectorText2}>
                        {MONTHS[month.getMonth()]}
                      </AppText>
                      <ArrowDownIcon width={16} height={16} color="#FFFFFF" />
                    </Pressable>
                  </View>
                  <View style={styles.arrows}>
                    <Arrow
                      label="Previous month"
                      symbol="‹"
                      onPress={() => shiftMonth(-1)}
                    />
                    <Arrow
                      label="Next month"
                      symbol="›"
                      disabled={isCurrentMonth && !allowFuture}
                      onPress={() => shiftMonth(1)}
                    />
                  </View>
                </>
              ) : (
                <View style={styles.pickerHeader}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      mode === "year" ? "Back to calendar" : "Back to years"
                    }
                    hitSlop={8}
                    onPress={() => setMode(mode === "year" ? "day" : "year")}
                    style={styles.arrow}
                  >
                    <AppText style={styles.arrowText}>‹</AppText>
                  </Pressable>
                  <AppText style={styles.monthTitle}>
                    {mode === "year" ? "Select year" : "Select month"}
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.body}>
              {mode === "year" ? (
                <ScrollView
                  style={styles.selectorScroll}
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.selectorGrid}>
                    {yearRows.map((row, rowIndex) => (
                      <View key={rowIndex} style={styles.selectorRow}>
                        {row.map((year) => (
                          <SelectorOption
                            key={year}
                            label={`${year}`}
                            selected={year === month.getFullYear()}
                            onPress={() => selectYear(year)}
                          />
                        ))}
                        {row.length < 4
                          ? Array.from(
                              { length: 4 - row.length },
                              (_, index) => (
                                <View
                                  key={`empty-${index}`}
                                  style={styles.selectorSpacer}
                                />
                              ),
                            )
                          : null}
                      </View>
                    ))}
                  </View>
                </ScrollView>
              ) : mode === "month" ? (
                <View style={styles.selectorGrid}>
                  {monthRows.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.selectorRow}>
                      {row.map((monthName, columnIndex) => {
                        const monthIndex = rowIndex * 3 + columnIndex
                        const disabled =
                          !allowFuture &&
                          month.getFullYear() === today.getFullYear() &&
                          monthIndex > today.getMonth()

                        return (
                          <SelectorOption
                            key={monthName}
                            label={monthName}
                            selected={monthIndex === month.getMonth()}
                            disabled={disabled}
                            onPress={() => selectMonth(monthIndex)}
                          />
                        )
                      })}
                    </View>
                  ))}
                </View>
              ) : (
                <>
                  <View style={styles.week}>
                    {WEEK_DAYS.map((day, index) => (
                      <View key={index} style={styles.weekdayCell}>
                        <AppText style={styles.weekday}>{day}</AppText>
                      </View>
                    ))}
                  </View>

                  {getWeeks(month).map((week, weekIndex) => (
                    <View key={weekIndex} style={styles.week}>
                      {week.map((day) => {
                        if (day.getMonth() !== month.getMonth()) {
                          return (
                            <View key={day.getTime()} style={styles.dayCell} />
                          )
                        }

                        const selected = isSameDay(day, draft)
                        const isToday = isSameDay(day, today)
                        const future = day > today
                        const disabled = future && !allowFuture

                        return (
                          <Pressable
                            key={day.getTime()}
                            accessibilityRole="button"
                            accessibilityLabel={day.toLocaleDateString(
                              "en-US",
                              {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                            accessibilityState={{ selected, disabled }}
                            disabled={disabled}
                            onPress={() => setDraft(day)}
                            style={styles.dayCell}
                          >
                            <View
                              style={[
                                styles.dayCircle,
                                isToday && !selected && styles.todayCircle,
                              ]}
                            >
                              {selected ? <GradientFill diagonal /> : null}
                              <AppText
                                style={[
                                  styles.dayText,
                                  isToday && styles.todayText,
                                  selected && styles.selectedText,
                                  disabled && styles.futureText,
                                ]}
                              >
                                {day.getDate()}
                              </AppText>
                            </View>
                          </Pressable>
                        )
                      })}
                    </View>
                  ))}
                </>
              )}
            </View>
          </View>

          {/* Confirm */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select date"
            onPress={confirm}
            style={styles.confirmButton}
          >
            <LinearGradient
              colors={["#0CA88D", "#2779B6", "#7B20C9"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.confirmGradient}
            >
              <AppText style={styles.confirmText}>Select Date</AppText>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  )
}

const SelectorOption = ({ label, selected, disabled = false, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ selected, disabled }}
    disabled={disabled}
    onPress={onPress}
    style={[
      styles.selectorOption,
      selected && styles.selectorOptionSelected,
      disabled && styles.arrowDisabled,
    ]}
  >
    {selected ? <GradientFill /> : null}
    <AppText
      style={[styles.selectorText, selected && styles.selectorTextSelected]}
    >
      {label}
    </AppText>
  </Pressable>
)

const Arrow = ({ label, symbol, disabled = false, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    disabled={disabled}
    hitSlop={8}
    onPress={onPress}
    style={[styles.arrow, disabled && styles.arrowDisabled]}
  >
    <AppText style={styles.arrowText}>{symbol}</AppText>
  </Pressable>
)

export default ExpenseCalendar

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sheet: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#F3F3F8",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    marginBottom: 14,
    borderRadius: 2,
    backgroundColor: "#C9C9D1",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  title: {
    fontSize: FONT_SIZE.section,
    lineHeight: 24,
    fontWeight: "600",
    color: "#161616",
  },
  subtitle: {
    marginTop: 2,
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    color: "#7135D0",
    fontWeight: "500",
  },
  closeText: {
    fontSize: FONT_SIZE.page,
    lineHeight: 26,
    color: "#555555",
  },
  chips: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
    marginBottom: 12,
  },
  chip: {
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E4E2EC",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  chipActive: {
    borderColor: "transparent",
  },
  chipText: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    fontWeight: "600",
    color: "#30323D",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  card: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 8,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 40,
  },
  body: {
    minHeight: 292,
    marginTop: 6,
  },
  dateSelector: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    overflow: "hidden",
  },
  selectorText2: {
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    position: "absolute",
    right: 10,
    paddingBottom: 6,
  },
  week: {
    flexDirection: "row",
    width: "100%",
  },
  weekdayCell: {
    width: `${100 / 7}%`,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  weekday: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    textAlign: "center",
    color: "#9A9AA5",
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dateSelectors: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthTitle: {
    fontSize: FONT_SIZE.title,
    lineHeight: 22,
    fontWeight: "600",
    color: "#222222",
  },
  arrows: {
    flexDirection: "row",
    gap: 8,
  },
  arrow: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "#F3F3F8",
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  arrowText: {
    fontSize: FONT_SIZE.page,
    lineHeight: 26,
    color: "#333333",
  },
  selectorScroll: {
    maxHeight: 292,
  },
  selectorGrid: {
    gap: 8,
    paddingTop: 4,
  },
  selectorRow: {
    flexDirection: "row",
    gap: 8,
  },
  selectorOption: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#F3F3F8",
  },
  selectorOptionSelected: {
    backgroundColor: "transparent",
  },
  selectorSpacer: {
    flex: 1,
    minHeight: 46,
  },
  selectorText: {
    fontSize: FONT_SIZE.secondary,
    lineHeight: 20,
    color: "#444444",
  },
  selectorTextSelected: {
    fontWeight: "700",
    color: "#FFFFFF",
  },
  dayCircle: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    overflow: "hidden",
  },
  todayCircle: {
    borderWidth: 1.5,
    borderColor: "#0CA88D",
  },
  dayText: {
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    color: "#222222",
  },
  todayText: {
    fontWeight: "600",
    color: "#087F6A",
  },
  selectedText: {
    fontWeight: "700",
    color: "#FFFFFF",
  },
  futureText: {
    color: "#C8C8D0",
  },
  confirmButton: {
    marginTop: 14,
    borderRadius: 24,
    overflow: "hidden",
  },
  confirmGradient: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  confirmText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
})
