import { FONT_SIZE } from "../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import AppText from "./AppText";
import { BRAND_GRADIENT_COLORS } from "./GradientText";

const VehiclePicker = ({ vehicles, selectedId, onSelect }) => (
  <View style={styles.container}>
    <AppText style={styles.label}>Vehicle *</AppText>
    {vehicles.length ? (
      <ScrollView
        horizontal
        contentContainerStyle={styles.options}
        showsHorizontalScrollIndicator={false}
      >
        {vehicles.map((vehicle) => {
          const selected = vehicle.id === selectedId;
          const contents = (
            <View style={styles.optionContent}>
              <Image
                source={vehicle.image}
                resizeMode="contain"
                style={styles.image}
              />
              <AppText
                numberOfLines={1}
                style={[styles.name, selected && styles.selectedName]}
              >
                {vehicle.name}
              </AppText>
            </View>
          );

          return (
            <Pressable
              key={vehicle.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelect(vehicle.id)}
              style={styles.optionOuter}
            >
              {selected ? (
                <LinearGradient
                  colors={BRAND_GRADIENT_COLORS}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.selectedBorder}
                >
                  <View style={styles.option}>{contents}</View>
                </LinearGradient>
              ) : (
                <View style={[styles.option, styles.unselectedOption]}>
                  {contents}
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    ) : (
      <AppText style={styles.empty}>Add a vehicle to continue.</AppText>
    )}
  </View>
);

export default VehiclePicker;

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "600",
    color: "#333545",
  },
  options: {
    gap: 8,
    paddingVertical: 2,
  },
  optionOuter: {
    minWidth: 94,
    borderRadius: 13,
  },
  selectedBorder: {
    padding: 1.5,
    borderRadius: 13,
  },
  option: {
    minHeight: 45,
    justifyContent: "center",
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  unselectedOption: {
    borderWidth: 1,
    borderColor: "#ECEAF2",
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  image: {
    width: 24,
    height: 20,
  },
  name: {
    maxWidth: 98,
    fontSize: FONT_SIZE.caption,
    fontWeight: "500",
    color: "#505260",
  },
  selectedName: {
    color: "#382176",
    fontWeight: "700",
  },
  empty: {
    paddingVertical: 12,
    fontSize: FONT_SIZE.caption,
    color: "#777A87",
  },
});
