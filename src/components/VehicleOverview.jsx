import { FONT_SIZE } from "../constants/typography";
import { useRef, useSyncExternalStore } from "react";
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import ArrowDownIcon from "../../assets/Icons/ArrowDown";
import AppText from "./AppText";
import {
  getVehicles,
  subscribeToVehicles,
} from "../services/vehicles";

const VEHICLE_SPENDING = {
  scooter: {
    monthlySpend: "₹ 3,200",
    lastMonth: "₹ 3,800",
    change: -16,
    fuel: "₹ 2,300",
    other: "₹ 900",
  },
  bike: {
    monthlySpend: "₹ 8,450",
    lastMonth: "₹ 9,600",
    change: -12,
    fuel: "₹ 5,800",
    other: "₹ 2,650",
  },
  car: {
    monthlySpend: "₹ 12,400",
    lastMonth: "₹ 14,200",
    change: -13,
    fuel: "₹ 8,900",
    other: "₹ 3,500",
  },
};

const EMPTY_SPENDING = {
  monthlySpend: "₹ 0",
  lastMonth: "₹ 0",
  change: null,
  fuel: "₹ 0",
  other: "₹ 0",
};

const DEFAULT_VEHICLE_ORDER = {
  scooter: 0,
  bike: 1,
  car: 2,
};

const TAB_HEIGHT = 88
const FOOT = 20 // how far the selected tab curves out over its neighbours
const SEAM = 2 // how far the white tab overlaps the card, to hide its border
const BORDER = "#A6B9F4"
const INACTIVE_BG = "#E7EDFC"

// Slanted tab, used for every unselected vehicle.
const InactiveShape = ({ width: w }) => {
  const h = TAB_HEIGHT - 1
  const d = `M 0 ${h} L 12 22 C 15 8 23 0 36 0 L ${w - 36} 0 C ${w - 23} 0 ${w - 15} 8 ${w - 12} 22 L ${w} ${h} Z`

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={w} height={h}>
        <Path d={d} fill={INACTIVE_BG} />
      </Svg>
    </View>
  )
}

// White tab that flows into the card. A side on the card's edge stays straight.
const SelectedShape = ({ width: w, flareLeft, flareRight }) => {
  const h = TAB_HEIGHT
  const b = h - 0.5 // centre of the card's 1px top border

  const left = flareLeft
    ? `M ${-FOOT} ${b} C -4 ${b} 1 ${b - 9} 3 ${b - 22} L 9 22 C 11 8 20 0.5 33 0.5`
    : `M 0.5 ${h + SEAM} L 0.5 26 C 0.5 11 14 0.5 33 0.5`
  const right = flareRight
    ? `L ${w - 33} 0.5 C ${w - 20} 0.5 ${w - 11} 8 ${w - 9} 22 L ${w - 3} ${b - 22} C ${w - 1} ${b - 9} ${w + 4} ${b} ${w + FOOT} ${b}`
    : `L ${w - 33} 0.5 C ${w - 14} 0.5 ${w - 0.5} 11 ${w - 0.5} 26 L ${w - 0.5} ${h + SEAM}`
  const outline = `${left} ${right}`
  // The fill also hides the card's top border underneath the tab.
  const fill = `${outline} L ${flareRight ? w + FOOT : w} ${h + SEAM} L ${flareLeft ? -FOOT : 0} ${h + SEAM} Z`

  return (
    <View pointerEvents="none" style={styles.selectedShape}>
      <Svg
        width={w + FOOT * 2}
        height={h + SEAM}
        viewBox={`${-FOOT} 0 ${w + FOOT * 2} ${h + SEAM}`}
      >
        <Path d={fill} fill="#FFFFFF" />
        <Path d={outline} fill="none" stroke={BORDER} strokeWidth={1} />
      </Svg>
    </View>
  )
}

export const ALL_VEHICLES_ID = "all"

const parseAmount = (value) => Number(String(value).replace(/[^0-9]/g, "")) || 0
const formatRupees = (value) =>
  `₹ ${new Intl.NumberFormat("en-IN").format(value)}`

// Adds every vehicle's figures together for the "All Vehicles" card.
const sumSpending = (list) => {
  const total = (key) =>
    list.reduce((sum, vehicle) => sum + parseAmount(vehicle[key]), 0)
  const current = total("monthlySpend")
  const last = total("lastMonth")
  const percent = last > 0 ? Math.round((Math.abs(current - last) / last) * 100) : 0

  return {
    monthlySpend: formatRupees(current),
    lastMonth: formatRupees(last),
    change: last > 0 ? (current <= last ? -percent : percent) : null,
    fuel: formatRupees(total("fuel")),
    other: formatRupees(total("other")),
  }
}

const ALL_ICON_COLORS = ["#8871E9", "#36B99A", "#F28B5C", "#6F9BF2"]

// Four coloured squares, used as the picture on the "All Vehicles" tab.
const TabImage = ({ tab, style }) =>
  tab.isAll ? (
    <Animated.View style={[style, styles.allIconBox]}>
      <View style={styles.allGrid}>
        {ALL_ICON_COLORS.map((color) => (
          <View
            key={color}
            style={[styles.allSquare, { backgroundColor: color }]}
          />
        ))}
      </View>
    </Animated.View>
  ) : (
    <Animated.Image source={tab.image} style={style} resizeMode="contain" />
  )

const VehicleOverview = ({ selectedId = ALL_VEHICLES_ID, onSelect }) => {
  const storedVehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const vehicles = storedVehicles.map((vehicle) => ({
    ...vehicle,
    ...(VEHICLE_SPENDING[vehicle.id] ?? EMPTY_SPENDING),
  })).sort((first, second) => {
    const firstOrder = DEFAULT_VEHICLE_ORDER[first.id];
    const secondOrder = DEFAULT_VEHICLE_ORDER[second.id];

    if (firstOrder === undefined) return secondOrder === undefined ? 0 : -1;
    if (secondOrder === undefined) return 1;
    return firstOrder - secondOrder;
  });

  // "All Vehicles" always comes first.
  const tabs = [
    {
      id: ALL_VEHICLES_ID,
      name: "All Vehicles",
      isAll: true,
      ...sumSpending(vehicles),
    },
    ...vehicles,
  ]

  const { width: screenWidth } = useWindowDimensions()

  const visibleTabCount = Math.max(1, Math.min(tabs.length, 3))
  const tabWidth = Math.max(0, screenWidth - 32) / visibleTabCount

  const scrollRef = useRef(null)
  const tabLayouts = useRef({})
  const imageScales = useRef({})

  const selectedVehicle = tabs.find((tab) => tab.id === selectedId) ?? tabs[0]

  // One zoom value per tab, created when first needed.
  const getScale = (id) => {
    if (!imageScales.current[id]) {
      imageScales.current[id] = new Animated.Value(
        id === selectedVehicle.id ? 1.4 : 1,
      )
    }
    return imageScales.current[id]
  }

  const scrollToVehicle = (id) => {
    requestAnimationFrame(() => {
      const layout = tabLayouts.current[id]

      if (layout && scrollRef.current) {
        scrollRef.current.scrollTo({
          x: Math.max(0, layout.x + layout.width / 2 - screenWidth / 2 + 16),
          animated: true,
        })
      }
    })
  }

  const selectVehicle = (id) => {
    if (id === selectedVehicle.id) return

    Animated.parallel(
      [
        Animated.spring(getScale(selectedVehicle.id), {
          toValue: 1,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }),
        Animated.spring(getScale(id), {
          toValue: 1.4,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }),
      ],
    ).start()

    onSelect?.(id)
    scrollToVehicle(id)
  }

  const handleTabLayout = (id, event) => {
    tabLayouts.current[id] = event.nativeEvent.layout
  }

  return (
    <>
      <ScrollView
        ref={scrollRef}
        horizontal
        scrollEnabled={tabs.length > 3}
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
        keyboardShouldPersistTaps="handled"
      >
        {tabs.map((vehicle, index) => {
          const isSelected = vehicle.id === selectedVehicle.id
          const imageScale = getScale(vehicle.id)

          if (isSelected) {
            return (
              <Pressable
                key={vehicle.id}
                onLayout={(event) => handleTabLayout(vehicle.id, event)}
                accessibilityRole="button"
                accessibilityState={{ selected: true }}
                accessibilityLabel={`${vehicle.name} expenses, selected`}
                onPress={() => selectVehicle(vehicle.id)}
                style={[styles.tabSelected, { width: tabWidth }]}
              >
                <SelectedShape
                  width={tabWidth}
                  flareLeft={index > 0}
                  flareRight={index < tabs.length - 1}
                />
                <TabImage
                  tab={vehicle}
                  style={[
                    styles.tabImageSelected,
                    { transform: [{ scale: imageScale }] },
                  ]}
                />
              </Pressable>
            )
          }

          return (
            <Pressable
              key={vehicle.id}
              onLayout={(event) => handleTabLayout(vehicle.id, event)}
              accessibilityRole="button"
              accessibilityState={{ selected: false }}
              accessibilityLabel={`Show ${vehicle.name} expenses`}
              onPress={() => selectVehicle(vehicle.id)}
              style={[styles.tab, { width: tabWidth }]}
            >
              <InactiveShape width={tabWidth} />
              <TabImage
                tab={vehicle}
                style={[
                  styles.tabImage,
                  { transform: [{ scale: imageScale }] },
                ]}
              />

              <AppText numberOfLines={1} style={styles.tabName}>
                {vehicle.name}
              </AppText>
            </Pressable>
          )
        })}
      </ScrollView>

      <View style={styles.summaryCard}>
        <AppText style={styles.vehicleTitle}>{selectedVehicle.name}</AppText>

        <View style={styles.spendRow}>
          <AppText style={styles.monthlySpend}>
            {selectedVehicle.monthlySpend}
          </AppText>

          <View style={styles.changeBadge}>
            {selectedVehicle.change < 0 ? (
              <ArrowDownIcon width={14} height={14} color="#FFFFFF" />
            ) : selectedVehicle.change > 0 ? (
              <AppText style={styles.changeText}>↑</AppText>
            ) : null}
            <AppText style={styles.changeText}>
              {selectedVehicle.change == null
                ? "—"
                : `${Math.abs(selectedVehicle.change)}%`}
            </AppText>
          </View>
        </View>

        <AppText style={styles.comparison}>
          vs last month ({selectedVehicle.lastMonth})
        </AppText>

        <View style={styles.divider} />

        <View style={styles.breakdown}>
          <View style={styles.breakdownItem}>
            <View style={[styles.categoryIcon, styles.fuelIconBackground]}>
              <Image
                source={require("../../assets/images/Fuel_Pump.png")}
                style={styles.categoryImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.categoryText}>
              <AppText style={styles.categoryTitle}>Fuel</AppText>

              <AppText style={styles.categoryAmount}>
                {selectedVehicle.fuel}
              </AppText>
            </View>
          </View>

          <View style={styles.breakdownItem}>
            <View style={[styles.categoryIcon, styles.otherIconBackground]}>
              <Image
                source={require("../../assets/images/Repair_Gear.png")}
                style={styles.categoryImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.categoryText}>
              <AppText style={styles.categoryTitle}>Others</AppText>

              <AppText style={styles.categoryAmount}>
                {selectedVehicle.other}
              </AppText>
            </View>
          </View>
        </View>
      </View>
    </>
  )
}

export default VehicleOverview

const styles = StyleSheet.create({
  /* Vehicle tabs */
  tabsScroll: {
    flexGrow: 0,
    marginBottom: -SEAM,
    zIndex: 1,
    overflow: "hidden", // keep extra tabs within the card's width
  },

  tabsContent: {
    alignItems: "flex-end",
    paddingBottom: SEAM, // room for the overlap, so it isn't clipped
  },

  tab: {
    height: TAB_HEIGHT - 1,
    marginBottom: 1,
    paddingHorizontal: 14,
    paddingBottom: 6,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  tabImage: {
    width: 52,
    height: 50,
  },

  tabName: {
    maxWidth: "100%",
    marginTop: 1,
    fontSize: FONT_SIZE.body,
    lineHeight: 18,
    textAlign: "center",
    fontWeight: "600",
  },

  tabSelected: {
    height: TAB_HEIGHT,
    paddingBottom: 8,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 2,
  },

  selectedShape: {
    position: "absolute",
    top: 0,
    left: -FOOT,
  },

  tabImageSelected: {
    width: 54,
    height: 58,
  },
  allIconBox: {
    alignItems: "center",
    justifyContent: "center",
  },

  allGrid: {
    width: 34,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },

  allSquare: {
    width: 15,
    height: 15,
    borderRadius: 5,
  },

  summaryCard: {
    marginTop: -1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: BORDER,
    borderTopEndRadius: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  vehicleTitle: {
    marginBottom: 12,
    fontSize: FONT_SIZE.section,
    fontWeight: "500",
    color: "#111111",
    position: "relative",
    zIndex: 100,
  },

  spendRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  monthlySpend: {
    fontSize: FONT_SIZE.display,
    lineHeight: 40,
    fontWeight: "700",
    color: "#242B0B",
    letterSpacing: -1.4,
  },

  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginLeft: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 24,
    backgroundColor: "#00BD80",
  },

  changeText: {
    fontSize: FONT_SIZE.metric,
    lineHeight: 25,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  comparison: {
    marginTop: 6,
    fontSize: FONT_SIZE.section,
    lineHeight: 26,
    color: "#626262",
  },

  divider: {
    height: 1,
    marginTop: 20,
    marginBottom: 18,
    backgroundColor: "#D4C8FF",
  },

  breakdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 12,
  },

  breakdownItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  categoryIcon: {
    width: 56,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },

  fuelIconBackground: {
    backgroundColor: "#D8D0FF",
  },

  otherIconBackground: {
    backgroundColor: "#BDF3E7",
  },

  categoryImage: {
    width: 42,
    height: 42,
  },

  categoryText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },

  categoryTitle: {
    fontSize: FONT_SIZE.title,
    lineHeight: 24,
    fontWeight: "500",
    color: "#111111",
  },

  categoryAmount: {
    fontSize: FONT_SIZE.metric,
    fontWeight: '500',
    lineHeight: 28,
    color: "#626262",
  },
})