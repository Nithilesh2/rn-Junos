import { FONT_SIZE } from "../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import AppText from "./AppText";
import { BRAND_GRADIENT_COLORS } from "./GradientText";

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isSameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();

// Always 6 weeks, so the sheet never changes height between months.
const getWeeks = (month) => {
  const year = month.getFullYear();
  const index = month.getMonth();
  const offset = new Date(year, index, 1).getDay();

  return Array.from({ length: 6 }, (_, week) =>
    Array.from(
      { length: 7 },
      (_, day) => new Date(year, index, week * 7 + day - offset + 1),
    ),
  );
};

// Render only while open, so it starts on the selected date's month each time.
const ExpenseCalendar = ({ value, onChange, onClose }) => {
  const [month, setMonth] = useState(
    () => new Date(value.getFullYear(), value.getMonth(), 1),
  );

  const { height } = useWindowDimensions();
  // 0 = closed, 1 = open. Drives both the backdrop and the sheet.
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress]);

  // Slide out first, then let the parent unmount the modal.
  const close = () => {
    Animated.timing(progress, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  };

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  });

  const today = startOfDay(new Date());
  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  );
  const isCurrentMonth =
    month.getFullYear() === today.getFullYear() &&
    month.getMonth() === today.getMonth();

  const shiftMonth = (step) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));

  const select = (day) => {
    onChange(day);
    close();
  };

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
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          style={[styles.sheet, { transform: [{ translateY }] }]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <AppText style={styles.monthTitle}>
              {month.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </AppText>
            <View style={styles.arrows}>
              <Arrow
                label="Previous month"
                symbol="‹"
                onPress={() => shiftMonth(-1)}
              />
              <Arrow
                label="Next month"
                symbol="›"
                disabled={isCurrentMonth}
                onPress={() => shiftMonth(1)}
              />
            </View>
          </View>

          <View style={styles.chips}>
            {[
              ["Today", today],
              ["Yesterday", yesterday],
            ].map(([label, day]) => {
              const active = isSameDay(day, value);

              return (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => select(day)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <AppText
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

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
                // Keep the grid aligned, but hide other months' days.
                if (day.getMonth() !== month.getMonth()) {
                  return <View key={day.getTime()} style={styles.dayCell} />;
                }

                const selected = isSameDay(day, value);
                const isToday = isSameDay(day, today);
                const future = day > today;

                return (
                  <Pressable
                    key={day.getTime()}
                    accessibilityRole="button"
                    accessibilityLabel={day.toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                    accessibilityState={{ selected, disabled: future }}
                    disabled={future}
                    onPress={() => select(day)}
                    style={styles.dayCell}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        isToday && !selected && styles.todayCircle,
                      ]}
                    >
                      {selected ? (
                        <LinearGradient
                          colors={BRAND_GRADIENT_COLORS}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={StyleSheet.absoluteFill}
                        />
                      ) : null}
                      <AppText
                        style={[
                          styles.dayText,
                          isToday && styles.todayText,
                          selected && styles.selectedText,
                          future && styles.futureText,
                        ]}
                      >
                        {day.getDate()}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Animated.View>
      </View>
    </Modal>
  );
};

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
);

export default ExpenseCalendar;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.42)",
  },
  sheet: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    marginBottom: 16,
    borderRadius: 2,
    backgroundColor: "#DDDDDD",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthTitle: {
    fontSize: FONT_SIZE.section,
    lineHeight: 24,
    fontWeight: "600",
    color: "#222222",
  },
  arrows: {
    flexDirection: "row",
    gap: 8,
  },
  arrow: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  arrowText: {
    fontSize: FONT_SIZE.page,
    lineHeight: 26,
    color: "#333333",
  },
  chips: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "#F5F5F5",
  },
  chipActive: {
    backgroundColor: "#E5F6F3",
  },
  chipText: {
    fontSize: FONT_SIZE.secondary,
    lineHeight: 18,
    fontWeight: "500",
    color: "#555555",
  },
  chipTextActive: {
    color: "#087F6A",
  },
  week: {
    flexDirection: "row",
  },
  weekdayCell: {
    flex: 1,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  weekday: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#999999",
  },
  dayCell: {
    flex: 1,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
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
    color: "#CCCCCC",
  },
});