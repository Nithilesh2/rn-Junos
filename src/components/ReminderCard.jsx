import { useEffect, useRef, useState } from "react";
import { Animated, Image, Pressable, StyleSheet, View } from "react-native";
import { FONT_SIZE } from "../constants/typography";
import AppText from "./AppText";

const formatDate = (dateValue) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ""

  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  if (date.toDateString() === today.toDateString()) return "Today"
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow"

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  })
}

const formatTime = (dateValue) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

const RESULT_MESSAGES = {
  done: "Marked as done",
  snoozed: "We'll remind you later",
}

const COLLAPSE_MS = 250

// Green confirmation shown in place of the card after Done / Remind Me Later.
// It appears at once at the card's own height, stays for `visibleMs`, then
// shrinks away so the cards below slide up into the space.
const ResultCard = ({ reminder, status, height, visibleMs, onGone }) => {
  const [collapse] = useState(() => new Animated.Value(1))
  const [fullHeight, setFullHeight] = useState(null)
  const goneRef = useRef(onGone)

  useEffect(() => {
    goneRef.current = onGone
  })

  useEffect(() => {
    let animation
    const timer = setTimeout(() => {
      animation = Animated.timing(collapse, {
        toValue: 0,
        duration: COLLAPSE_MS,
        useNativeDriver: false, // animates height, which can't run natively
      })
      animation.start(({ finished }) => {
        if (finished) goneRef.current?.()
      })
    }, visibleMs)

    return () => {
      clearTimeout(timer)
      animation?.stop()
    }
  }, [collapse, visibleMs])

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      onLayout={(event) => {
        if (fullHeight === null) setFullHeight(event.nativeEvent.layout.height)
      }}
      style={[
        styles.resultWrap,
        fullHeight !== null && {
          height: collapse.interpolate({
            inputRange: [0, 1],
            outputRange: [0, fullHeight],
          }),
          opacity: collapse,
        },
      ]}
    >
      <View style={[styles.resultCard, { minHeight: height || 110 }]}>
        <View style={styles.resultBadge}>
          <AppText style={styles.resultTick}>✓</AppText>
        </View>
        <View style={styles.reminderText}>
          <AppText numberOfLines={1} style={styles.resultTitle}>
            {RESULT_MESSAGES[status]}
          </AppText>
          <AppText numberOfLines={1} style={styles.resultSubtitle}>
            {reminder.title} • {reminder.vehicleName}
          </AppText>
        </View>
      </View>
    </Animated.View>
  )
}

const ReminderCard = ({
  reminder,
  status,
  resultMs = 1800,
  onSnooze,
  onComplete,
  onDismissed,
}) => {
  // Remember the card's height so the green card can match it exactly.
  const [cardHeight, setCardHeight] = useState(0)

  if (!reminder) return null
  if (status) {
    return (
      <ResultCard
        reminder={reminder}
        status={status}
        height={cardHeight}
        visibleMs={resultMs}
        onGone={onDismissed}
      />
    )
  }

  return (
    <View
      style={styles.card}
      onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
    >
      <View style={styles.topRow}>
        <View style={styles.pill}>
          <AppText style={styles.pillText}>
            {formatDate(reminder.scheduledAt)}
          </AppText>
        </View>
        <View style={styles.pill}>
          <Image
            source={require("../../assets/images/RecentActivityIcon.svg")}
            style={styles.timeIcon}
            contentFit="contain"
          />
          <AppText style={styles.pillText}>
            {formatTime(reminder.scheduledAt)}
          </AppText>
        </View>
      </View>

      <View style={styles.reminderContent}>
        <View style={styles.bellContainer}>
          <Image
            source={require("../../assets/images/Bell.png")}
            style={styles.bell}
            resizeMode="contain"
          />
        </View>
        <View style={styles.reminderText}>
          <AppText numberOfLines={1} style={styles.title}>
            {reminder.title}
          </AppText>
          <AppText numberOfLines={1} style={styles.subtitle}>
            {reminder.vehicleName}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remind me later"
          disabled={!onSnooze}
          onPress={() => onSnooze?.(reminder)}
          style={styles.action}
        >
          <Image
            source={require("../../assets/images/RemainderIcon.svg")}
            style={styles.reminderIcon}
            contentFit="contain"
          />
          <AppText style={styles.actionText}>Remind Me Later</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mark reminder as done"
          disabled={!onComplete}
          onPress={() => onComplete?.(reminder)}
          style={styles.action1}
        >
          <Image
            source={require("../../assets/images/TickIcon.svg")}
            style={styles.doneIcon}
            contentFit="contain"
          />
          <AppText style={styles.actionText}>Done</AppText>
        </Pressable>
      </View>
    </View>
  )
}

export default ReminderCard

const styles = StyleSheet.create({
  card: {
    marginTop: 15,
    paddingHorizontal: 10,
    paddingTop: 10,
    borderWidth: 1,
    borderColor: "#F4D889",
    borderRadius: 14,
    backgroundColor: "#FFF7DE",
  },
  resultWrap: {
    paddingTop: 15, // the same gap the normal card has above it
    overflow: "hidden",
  },
  resultCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#8FDDB9",
    borderRadius: 14,
    backgroundColor: "#E6F8EF",
  },
  resultBadge: {
    width: 55,
    height: 55,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    backgroundColor: "#00BD80",
  },
  resultTick: {
    fontSize: FONT_SIZE.page,
    lineHeight: 32,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  resultTitle: {
    fontSize: FONT_SIZE.section,
    lineHeight: 24,
    fontWeight: "600",
    color: "#0B6B4B",
  },
  resultSubtitle: {
    marginTop: 1,
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    fontWeight: "500",
    color: "#2F7F63",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  pill: {
    width: 115,
    paddingHorizontal: 10,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 18,
    backgroundColor: "#FFECB1",
    flexDirection: "row",
    justifyContent: "center",
  },
  pillText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 16,
    fontWeight: "500",
    color: "#272727",
  },
  timeIcon: {
    width: 10,
    height: 10,
    marginRight: 4,
  },
  reminderContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 14,
    paddingHorizontal: 5,
  },
  bellContainer: {
    width: 45,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    backgroundColor: "#FFE9A0",
  },
  bell: {
    width: 22,
    height: 22,
  },
  reminderText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },
  title: {
    fontSize: FONT_SIZE.metric,
    lineHeight: 22,
    fontWeight: "600",
    color: "#111111",
  },
  subtitle: {
    marginTop: 1,
    fontSize: FONT_SIZE.secondary,
    lineHeight: 18,
    color: "#222222",
    fontWeight: "500",
  },
  actions: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    borderTopWidth: 1,
    borderTopColor: "#F2D98F",
    gap: 10,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 15,
  },
  action1: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingLeft: 30,
  },
  reminderIcon: {
    width: 14,
    height: 14,
    marginRight: 8,
  },
  doneIcon: {
    width: 14,
    height: 11,
    marginRight: 8,
  },
  actionText: {
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    color: "#222222",
    fontWeight: "600",
  },
})
