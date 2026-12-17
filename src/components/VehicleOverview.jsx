/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/refs */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import ArrowDownIcon from "../../assets/Icons/ArrowDown";
import { FONT_SIZE } from "../constants/typography";
import { getVehicles, subscribeToVehicles } from "../services/vehicles";
import AppText from "./AppText";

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
}

const EMPTY_SPENDING = {
  monthlySpend: "₹ 0",
  lastMonth: "₹ 0",
  change: null,
  fuel: "₹ 0",
  other: "₹ 0",
}

const DEFAULT_VEHICLE_ORDER = {
  scooter: 0,
  bike: 1,
  car: 2,
}

const TAB_HEIGHT = 77
const FOOT = 20 // how far the selected tab curves out over its neighbours
const SEAM = 2 // how far the white tab overlaps the card, to hide its border
const BORDER = "#A6B9F4"
const INACTIVE_BG = "#E7EDFC"

const TITLE_LH = Math.round(FONT_SIZE.section * 1.3)
const NAME_SCALE = FONT_SIZE.body / FONT_SIZE.section
const NAME_CENTER_Y = TAB_HEIGHT - 13 // middle of the name under a tab image
const TITLE_CENTER_Y = TAB_HEIGHT + 12 + TITLE_LH / 2 // middle of the heading
const TITLE_X = 25 // left edge of the heading (card border + padding)
const IMAGE_SHIFT = 16 // how far a tab image moves when its name leaves/arrives
const FLIGHT_MS = 380
const RETURN_MS = 50 // the previous name going back to its tab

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

const Flyer = ({ text, from, to, onDone, duration = FLIGHT_MS }) => {
  const progress = useRef(new Animated.Value(0)).current
  const [box, setBox] = useState(null)

  const handleLayout = (event) => {
    if (box) return
    const { width } = event.nativeEvent.layout
    const place = (end) => ({
      x: end.centerX != null ? end.centerX - (width * end.scale) / 2 : end.left,
      y: end.centerY - (TITLE_LH * end.scale) / 2,
      scale: end.scale,
    })

    setBox({ from: place(from), to: place(to) })
  }

  useEffect(() => {
    if (!box) return

    Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onDone()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box])

  const range = (key) => (box ? [box.from[key], box.to[key]] : [0, 0])
  const lerp = (key) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: range(key) })

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={handleLayout}
      style={[
        styles.flyer,
        {
          opacity: box ? 1 : 0,
          transform: [
            { translateX: lerp("x") },
            { translateY: lerp("y") },
            { scale: box ? lerp("scale") : 1 },
          ],
        },
      ]}
    >
      <AppText numberOfLines={1} style={styles.flyerText}>
        {text}
      </AppText>
    </Animated.View>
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
  const percent =
    last > 0 ? Math.round((Math.abs(current - last) / last) * 100) : 0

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
  )
  const vehicles = storedVehicles
    .map((vehicle) => ({
      ...vehicle,
      ...(VEHICLE_SPENDING[vehicle.id] ?? EMPTY_SPENDING),
    }))
    .sort((first, second) => {
      const firstOrder = DEFAULT_VEHICLE_ORDER[first.id]
      const secondOrder = DEFAULT_VEHICLE_ORDER[second.id]

      if (firstOrder === undefined) return secondOrder === undefined ? 0 : -1
      if (secondOrder === undefined) return 1
      return firstOrder - secondOrder
    })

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
  const imageShifts = useRef({})
  const scrollX = useRef(0)
  const flightsLeft = useRef(0)
  const [flight, setFlight] = useState(null)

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

  // Vertical offset of a tab image while it settles into its new position.
  const getShift = (id) => {
    if (!imageShifts.current[id]) {
      imageShifts.current[id] = new Animated.Value(0)
    }
    return imageShifts.current[id]
  }

  const tabCenterX = (id, offset = scrollX.current) => {
    const layout = tabLayouts.current[id]
    return layout ? layout.x + layout.width / 2 - offset : null
  }

  // Where the tab strip will end up after it auto-scrolls to a tab.
  const scrollDestination = (id) => {
    const layout = tabLayouts.current[id]
    if (!layout) return scrollX.current

    const maxScroll = Math.max(0, tabWidth * tabs.length - (screenWidth - 32))
    const wanted = layout.x + layout.width / 2 - screenWidth / 2 + 16
    return Math.min(maxScroll, Math.max(0, wanted))
  }

  const finishFlight = () => {
    flightsLeft.current -= 1
    if (flightsLeft.current <= 0) setFlight(null)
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

    const fromId = selectedVehicle.id
    // The strip scrolls while the names fly, so aim for where tabs will be.
    const destination = scrollDestination(id)
    const fromCenter = tabCenterX(fromId, destination)
    const toCenter = tabCenterX(id)
    const isScrolling = Math.abs(destination - scrollX.current) > 1
    const target = tabs.find((tab) => tab.id === id)

    // Names fly between the tab and the heading; images slide with them.
    if (fromCenter != null && toCenter != null && target) {
      flightsLeft.current = 2
      setFlight({
        key: Date.now(),
        fromId,
        fromName: selectedVehicle.name,
        fromCenter,
        toName: target.name,
        toCenter,
        returnMs: isScrolling ? FLIGHT_MS : RETURN_MS,
      })
    }

    getShift(id).setValue(-IMAGE_SHIFT)
    getShift(fromId).setValue(IMAGE_SHIFT)

    const spring = (value, toValue) =>
      Animated.spring(value, {
        toValue,
        useNativeDriver: true,
        speed: 20,
        bounciness: 4,
      })

    Animated.parallel([
      spring(getScale(fromId), 1),
      spring(getScale(id), 1.4),
      spring(getShift(id), 0),
      spring(getShift(fromId), 0),
    ]).start()

    onSelect?.(id)
    scrollToVehicle(id)
  }

  const handleTabLayout = (id, event) => {
    tabLayouts.current[id] = event.nativeEvent.layout
  }

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        horizontal
        onScroll={(event) => {
          scrollX.current = event.nativeEvent.contentOffset.x
        }}
        scrollEventThrottle={16}
        scrollEnabled={tabs.length > 3}
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
        keyboardShouldPersistTaps="handled"
      >
        {tabs.map((vehicle, index) => {
          const isSelected = vehicle.id === selectedVehicle.id
          const imageScale = getScale(vehicle.id)
          const imageShift = getShift(vehicle.id)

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
                    {
                      transform: [
                        { translateY: imageShift },
                        { scale: imageScale },
                      ],
                    },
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
                  {
                    transform: [
                      { translateY: imageShift },
                      { scale: imageScale },
                    ],
                  },
                ]}
              />

              <AppText
                numberOfLines={1}
                style={[
                  styles.tabName,
                  flight?.fromId === vehicle.id && styles.hidden,
                ]}
              >
                {vehicle.name}
              </AppText>
            </Pressable>
          )
        })}
      </ScrollView>

      <View style={styles.summaryCard}>
        <AppText style={[styles.vehicleTitle, flight && styles.hidden]}>
          {selectedVehicle.name}
        </AppText>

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

      {flight && (
        <>
          <Flyer
            key={`${flight.key}-down`}
            text={flight.toName}
            from={{
              centerX: flight.toCenter,
              centerY: NAME_CENTER_Y,
              scale: NAME_SCALE,
            }}
            to={{ left: TITLE_X, centerY: TITLE_CENTER_Y, scale: 1 }}
            onDone={finishFlight}
          />
          <Flyer
            key={`${flight.key}-up`}
            text={flight.fromName}
            from={{ left: TITLE_X, centerY: TITLE_CENTER_Y, scale: 1 }}
            to={{
              centerX: flight.fromCenter,
              centerY: NAME_CENTER_Y,
              scale: NAME_SCALE,
            }}
            onDone={finishFlight}
            duration={flight.returnMs}
          />
        </>
      )}
    </View>
  )
}

export default VehicleOverview

const styles = StyleSheet.create({
  root: {
    position: "relative",
  },

  hidden: {
    opacity: 0,
  },

  flyer: {
    position: "absolute",
    left: 0,
    top: 0,
    zIndex: 50,
    transformOrigin: "left top",
  },

  flyerText: {
    fontSize: FONT_SIZE.section,
    lineHeight: TITLE_LH,
    fontWeight: "500",
    color: "#111111",
  },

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
    paddingHorizontal: 10,
    paddingBottom: 6,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  tabImage: {
    width: 44,
    height: 46,
  },

  tabName: {
    maxWidth: "100%",
    marginTop: 0,
    fontSize: FONT_SIZE.body,
    lineHeight: 16,
    textAlign: "center",
    fontWeight: "600",
  },

  tabSelected: {
    height: TAB_HEIGHT,
    paddingBottom: 10,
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
    width: 43,
    height: 45,
  },
  allIconBox: {
    alignItems: "center",
    justifyContent: "center",
  },

  allGrid: {
    width: 26,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
  },

  allSquare: {
    width: 11.5,
    height: 11.5,
    borderRadius: 4,
  },

  summaryCard: {
    marginTop: -1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: BORDER,
    borderTopEndRadius: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  vehicleTitle: {
    marginBottom: 10,
    fontSize: FONT_SIZE.section,
    lineHeight: TITLE_LH,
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
    fontSize: FONT_SIZE.brand,
    lineHeight: 35,
    fontWeight: "700",
    color: "#242B0B",
    letterSpacing: -1.4,
  },

  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginLeft: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 24,
    backgroundColor: "#00BD80",
  },

  changeText: {
    fontSize: FONT_SIZE.body,
    lineHeight: 22,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  comparison: {
    marginTop: 4,
    fontSize: FONT_SIZE.metric,
    lineHeight: 22,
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
    width: 52,
    height: 54,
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
    width: 36,
    height: 38,
  },

  categoryText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },

  categoryTitle: {
    fontSize: FONT_SIZE.action,
    lineHeight: 22,
    fontWeight: "500",
    color: "#111111",
  },

  categoryAmount: {
    fontSize: FONT_SIZE.title,
    fontWeight: "500",
    lineHeight: 26,
    color: "#626262",
  },
})
