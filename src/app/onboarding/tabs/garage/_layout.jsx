import { Stack } from "expo-router";

const GarageLayout = () => (
  <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="index" />
    <Stack.Screen
      name="[vehicleId]"
      options={{ animation: "slide_from_right" }}
    />
  </Stack>
);

export default GarageLayout;
