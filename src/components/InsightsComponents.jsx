import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import ArrowDownIcon from "../../assets/Icons/ArrowDown";
import ArrowLeftIcon from "../../assets/Icons/ArrowLeft";
import { FONT_SIZE } from "../constants/typography";
import AppText from "./AppText";
import { BrandLogo } from "./AuthUI";
import BottomSheet from "./BottomSheet";
import { BRAND_GRADIENT_COLORS } from "./GradientText";
import NotificationBell from "./NotificationBell";

export const CATEGORY_CONFIG = {
  fuel: {
    label: "Fuel",
    color: "#25BFA7",
    icon: require("../../assets/images/Fuel_Pump_1.png"),
  },
  service: {
    label: "Service",
    color: "#9161E8",
    icon: require("../../assets/images/service_Icon.png"),
  },
  repair: {
    label: "Repair",
    color: "#65B6E9",
    icon: require("../../assets/images/Repair_Gear_1.png"),
  },
  other: {
    label: "Others",
    color: "#65B6E9",
    icon: require("../../assets/images/List_Icon.png"),
  },
}

const currency = (amount) =>
  `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0))}`

export const formatCurrency = currency

export const PageHeader = ({ title, subtitle, back = false }) => (
  <View style={styles.pageHeader}>
    <View style={[styles.headerTopRow, back && styles.detailPageHeader]}>
      {back ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeftIcon width={24} height={24} color="#22242E" />
          </Pressable>
          <AppText numberOfLines={1} style={styles.detailTitle}>
            {title}
          </AppText>
          <View style={styles.headerTrailingSpacer} />
        </>
      ) : (
        <>
          <BrandLogo />
          <View style={styles.headerActions}>
            <NotificationBell style={styles.notificationButton} />
          </View>
        </>
      )}
    </View>
    {subtitle ? (
      <AppText style={styles.pageSubtitle}>{subtitle}</AppText>
    ) : null}
  </View>
)

export const InsightFilter = ({ title, value, options, onChange }) => {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${value}`}
        onPress={() => setVisible(true)}
        style={styles.filterButton}
      >
        <LinearGradient
          colors={BRAND_GRADIENT_COLORS}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.filterGradient}
        >
          <View style={styles.filterInner}>
            <AppText numberOfLines={1} style={styles.filterText}>
              {value}
            </AppText>
            <ArrowDownIcon width={16} height={16} color="#625A78" />
          </View>
        </LinearGradient>
      </Pressable>
      <BottomSheet
        visible={visible}
        title={title}
        onClose={() => setVisible(false)}
      >
        {options.map((option) => {
          const selected = option.value === value
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                onChange(option.value)
                setVisible(false)
              }}
              style={[
                styles.filterOption,
                selected && styles.filterOptionSelected,
              ]}
            >
              <AppText
                style={[
                  styles.filterOptionText,
                  selected && styles.filterOptionTextSelected,
                ]}
              >
                {option.label}
              </AppText>
              {selected ? (
                <LinearGradient
                  colors={BRAND_GRADIENT_COLORS}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.selectedCheck}
                >
                  <AppText style={styles.selectedCheckText}>✓</AppText>
                </LinearGradient>
              ) : null}
            </Pressable>
          )
        })}
      </BottomSheet>
    </>
  )
}

export const GradientAction = ({ title, onPress, compact = false }) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={[styles.gradientAction, compact && styles.compactAction]}
  >
    <LinearGradient
      colors={BRAND_GRADIENT_COLORS}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.gradientActionFill}
    >
      <AppText style={styles.gradientActionText}>{title}</AppText>
      <AppText style={styles.gradientActionArrow}>›</AppText>
    </LinearGradient>
  </Pressable>
)

export const SectionHeading = ({ title, action, onAction }) => (
  <View style={styles.sectionHeading}>
    <AppText style={styles.sectionHeadingText}>{title}</AppText>
    {action ? (
      <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
        <AppText style={styles.sectionAction}>{action}</AppText>
      </Pressable>
    ) : null}
  </View>
)

export const ExpenseDonut = ({ categories, total, size = 178 }) => {
  const strokeWidth = 22
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <View style={[styles.donutWrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#ECECF2"
          strokeWidth={strokeWidth}
        />
        {total > 0
          ? categories.map((item) => {
              const segment = (item.amount / total) * circumference
              const dashOffset = offset
              offset += segment
              return (
                <Circle
                  key={item.category}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={CATEGORY_CONFIG[item.category]?.color ?? "#65B6E9"}
                  strokeWidth={strokeWidth}
                  strokeDasharray={[segment, circumference - segment]}
                  strokeDashoffset={-dashOffset}
                  strokeLinecap="butt"
                  rotation={-90}
                  originX={size / 2}
                  originY={size / 2}
                />
              )
            })
          : null}
      </Svg>
      <View style={styles.donutCenter}>
        <AppText style={styles.donutTotal}>{currency(total)}</AppText>
        <AppText style={styles.donutCaption}>Total</AppText>
      </View>
    </View>
  )
}

export const MonthlyBarChart = ({ series }) => {
  const maximum = Math.max(...series.map((item) => item.amount), 1)
  return (
    <View style={styles.barChart}>
      {series.map((item) => (
        <View key={item.key} style={styles.barGroup}>
          <View style={styles.barTrack}>
            {item.amount > 0 ? (
              <LinearGradient
                colors={BRAND_GRADIENT_COLORS}
                start={{ x: 0, y: 1 }}
                end={{ x: 0, y: 0 }}
                style={[
                  styles.bar,
                  { height: `${Math.max((item.amount / maximum) * 100, 8)}%` },
                ]}
              />
            ) : null}
          </View>
          <AppText style={styles.barLabel}>{item.label}</AppText>
        </View>
      ))}
    </View>
  )
}

export const TrendLineChart = ({ series, unit }) => {
  const width = 320
  const height = 170
  const padding = { top: 16, right: 12, bottom: 28, left: 34 }
  const values = series.map((item) => item.value).filter(Number.isFinite)
  if (!values.length) {
    return (
      <View style={styles.emptyChart}>
        <AppText style={styles.emptyChartText}>
          Add fuel or odometer logs to see your {unit} trend.
        </AppText>
      </View>
    )
  }

  const minimum = Math.min(...values)
  const maximum = Math.max(...values)
  const range = maximum - minimum || Math.max(maximum * 0.12, 1)
  const points = series.map((item, index) => {
    const x =
      padding.left +
      (index * (width - padding.left - padding.right)) /
        Math.max(series.length - 1, 1)
    const y =
      item.value == null
        ? null
        : height -
          padding.bottom -
          ((item.value - minimum + (maximum === minimum ? range / 2 : 0)) /
            range) *
            (height - padding.top - padding.bottom)
    return { x, y, item }
  })
  const plotted = points.filter((point) => point.y != null)
  const path = plotted
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ")

  return (
    <View style={styles.trendChart}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {[0, 1, 2, 3].map((line) => {
          const y =
            padding.top + (line * (height - padding.top - padding.bottom)) / 3
          return (
            <Path
              key={line}
              d={`M ${padding.left} ${y} H ${width - padding.right}`}
              stroke="#E9E8F0"
              strokeWidth={1}
            />
          )
        })}
        {path ? (
          <Path
            d={path}
            fill="none"
            stroke="#8154E8"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {plotted.map((point) => (
          <Circle
            key={point.item.key}
            cx={point.x}
            cy={point.y}
            r={4}
            fill="#FFFFFF"
            stroke="#8154E8"
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.trendLabels}>
        {series.map((item) => (
          <AppText key={item.key} style={styles.barLabel}>
            {item.label}
          </AppText>
        ))}
      </View>
    </View>
  )
}

export const VehicleInsightRow = ({ vehicle, value, change, onPress }) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={styles.vehicleInsightRow}
  >
    <Image
      source={vehicle.image}
      resizeMode="contain"
      style={styles.vehicleInsightImage}
    />
    <AppText numberOfLines={1} style={styles.vehicleInsightName}>
      {vehicle.name}
    </AppText>
    <AppText numberOfLines={1} style={styles.vehicleInsightValue}>
      {value}
    </AppText>
    {change != null ? (
      <View
        style={[
          styles.changePill,
          change >= 0 ? styles.positiveChange : styles.negativeChange,
        ]}
      >
        {change >= 0 ? (
          <AppText style={styles.changeText}>↑</AppText>
        ) : (
          <ArrowDownIcon width={12} height={12} color="#139A57" />
        )}
        <AppText style={styles.changeText}>{Math.abs(change)}%</AppText>
      </View>
    ) : null}
    <AppText style={styles.rowArrow}>›</AppText>
  </Pressable>
)

const styles = StyleSheet.create({
  pageHeader: {
    marginBottom: 10,
  },
  headerTopRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  detailPageHeader: {
    minHeight: 54,
    justifyContent: "space-between",
    marginBottom: 14,
  },
  backButton: {
    width: 36,
    height: 40,
    justifyContent: "center",
  },
  headerTrailingSpacer: {
    width: 36,
  },
  detailTitle: {
    flex: 1,
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "700",
    textAlign: "center",
    color: "#171923",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pageSubtitle: {
    width: "100%",
    marginTop: 4,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#626577",
  },
  filterButton: {
    maxWidth: "100%",
    borderRadius: 22,
  },
  filterGradient: {
    padding: 1.5,
    borderRadius: 22,
  },
  filterInner: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
  filterText: {
    maxWidth: 150,
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "600",
    color: "#333545",
  },
  filterOption: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0EFF4",
  },
  filterOptionSelected: {
    backgroundColor: "#F7F3FF",
  },
  filterOptionText: {
    fontSize: FONT_SIZE.body,
    color: "#333545",
  },
  filterOptionTextSelected: {
    fontWeight: "700",
    color: "#6139B7",
  },
  selectedCheck: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  selectedCheckText: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  gradientAction: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderRadius: 20,
  },
  compactAction: {
    borderRadius: 16,
  },
  gradientActionFill: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  gradientActionText: {
    fontSize: FONT_SIZE.action,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  gradientActionArrow: {
    fontSize: FONT_SIZE.section,
    lineHeight: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionHeadingText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 21,
    fontWeight: "700",
    color: "#222433",
  },
  sectionAction: {
    fontSize: FONT_SIZE.action,
    fontWeight: "600",
    color: "#7135D0",
    textDecorationLine: "underline",
  },
  donutWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  donutCenter: {
    position: "absolute",
    alignItems: "center",
  },
  donutTotal: {
    fontSize: FONT_SIZE.section,
    lineHeight: 23,
    fontWeight: "700",
    color: "#242631",
  },
  donutCaption: {
    fontSize: FONT_SIZE.caption,
    color: "#777987",
  },
  barChart: {
    height: 138,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EDEBF3",
  },
  barGroup: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barTrack: {
    width: 24,
    height: "82%",
    alignItems: "center",
    justifyContent: "flex-end",
    borderRadius: 8,
  },
  bar: {
    width: "100%",
    minHeight: 4,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  barLabel: {
    marginTop: 7,
    fontSize: FONT_SIZE.micro,
    lineHeight: 14,
    color: "#717483",
  },
  trendChart: {
    width: "100%",
  },
  trendLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 26,
  },
  emptyChart: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "#F8F7FB",
  },
  emptyChartText: {
    maxWidth: 260,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    textAlign: "center",
    color: "#777987",
  },
  vehicleInsightRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#4F4A62",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  vehicleInsightImage: {
    width: 38,
    height: 34,
  },
  vehicleInsightName: {
    flex: 1,
    minWidth: 0,
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#2B2D3A",
  },
  vehicleInsightValue: {
    maxWidth: 82,
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#343645",
  },
  changePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 12,
  },
  positiveChange: {
    backgroundColor: "#DDF8EC",
  },
  negativeChange: {
    backgroundColor: "#FDE8E5",
  },
  changeText: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "700",
    color: "#139A57",
  },
  rowArrow: {
    fontSize: FONT_SIZE.section,
    lineHeight: 20,
    color: "#474957",
  },
})
