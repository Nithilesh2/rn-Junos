import { FONT_SIZE } from "../constants/typography";
import { router } from "expo-router";
import { useSyncExternalStore } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Notification01Icon from "../../assets/Icons/Notification01Icon";
import {
  getNotifications,
  subscribeToNotifications,
} from "../services/notifications";
import AppText from "./AppText";

// Bell with an unread count. Opens the Notifications screen.
const NotificationBell = ({ style }) => {
  const notifications = useSyncExternalStore(
    subscribeToNotifications,
    getNotifications,
    getNotifications,
  );
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        unreadCount > 0
          ? `Notifications, ${unreadCount} unread`
          : "Notifications"
      }
      onPress={() => router.push("/onboarding/notifications")}
      style={[styles.button, style]}
    >
      <Notification01Icon width={26} height={26} color="#171923" />
      {unreadCount > 0 ? (
        <View style={styles.badge}>
          <AppText style={styles.badgeText}>
            {unreadCount > 9 ? "9+" : unreadCount}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
};

export default NotificationBell;

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 9,
    backgroundColor: "#7B20C9",
  },
  badgeText: {
    fontSize: FONT_SIZE.micro,
    lineHeight: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});