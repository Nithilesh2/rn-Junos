import { FONT_SIZE } from "../../constants/typography";
import { router } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import ArrowLeftIcon from "../../../assets/Icons/ArrowLeft";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  removeAllNotifications,
  subscribeToNotifications,
} from "../../services/notifications";
import AppText from "./../../components/AppText";

const timeAgo = (dateValue) => {
  const minutes = Math.round((Date.now() - new Date(dateValue)) / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  if (minutes < 2880) return "Yesterday";
  return `${Math.floor(minutes / 1440)} days ago`;
};

const Notifications = () => {
  const notifications = useSyncExternalStore(
    subscribeToNotifications,
    getNotifications,
    getNotifications,
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const hasUnread = notifications.some((item) => !item.read);

  const markAllRead = () => {
    setMenuOpen(false);
    markAllNotificationsRead();
  };

  const removeAll = () => {
    setMenuOpen(false);
    Alert.alert("Remove all notifications?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: removeAllNotifications },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={12}
          onPress={() => router.back()}
          style={styles.headerButton}
        >
          <ArrowLeftIcon width={24} height={24} color="#111111" />
        </Pressable>

        <AppText style={styles.headerTitle}>Notifications</AppText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notification options"
          hitSlop={12}
          onPress={() => setMenuOpen((open) => !open)}
          style={[styles.headerButton, styles.menuButton]}
        >
          <View style={[styles.menuBar, styles.menuBarLong]} />
          <View style={[styles.menuBar, styles.menuBarMedium]} />
          <View style={[styles.menuBar, styles.menuBarShort]} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <AppText style={styles.emptyText}>No notifications</AppText>
        ) : (
          notifications.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => markNotificationRead(item.id)}
              style={styles.item}
            >
              <View style={styles.itemText}>
                <AppText
                  style={[styles.itemTitle, !item.read && styles.itemUnread]}
                >
                  {item.title}
                </AppText>
                <AppText style={styles.itemMessage}>{item.message}</AppText>
                <AppText style={styles.itemTime}>{timeAgo(item.createdAt)}</AppText>
              </View>
              {!item.read ? <View style={styles.unreadDot} /> : null}
            </Pressable>
          ))
        )}
      </ScrollView>

      {menuOpen ? (
        <>
          {/* Tap anywhere else to close the menu */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            onPress={() => setMenuOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.menu}>
            <Pressable
              accessibilityRole="button"
              disabled={!hasUnread}
              onPress={markAllRead}
              style={styles.menuItem}
            >
              <AppText
                style={[styles.menuText, !hasUnread && styles.menuTextDisabled]}
              >
                Mark all as read
              </AppText>
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              accessibilityRole="button"
              disabled={notifications.length === 0}
              onPress={removeAll}
              style={styles.menuItem}
            >
              <AppText
                style={[
                  styles.menuText,
                  notifications.length === 0 && styles.menuTextDisabled,
                ]}
              >
                Remove all
              </AppText>
            </Pressable>
          </View>
        </>
      ) : null}
    </View>
  );
};

export default Notifications;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F2F2F2",
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  headerButton: {
    width: 36,
    height: 40,
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "600",
    color: "#111111",
  },
  menuButton: {
    alignItems: "flex-end",
    gap: 5,
  },
  menuBar: {
    height: 2,
    borderRadius: 1,
    backgroundColor: "#111111",
  },
  menuBarLong: {
    width: 24,
  },
  menuBarMedium: {
    width: 18,
  },
  menuBarShort: {
    width: 12,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  emptyText: {
    marginTop: 40,
    textAlign: "center",
    fontSize: FONT_SIZE.action,
    color: "#777777",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#DDDDDD",
  },
  itemText: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: FONT_SIZE.metric,
    lineHeight: 24,
    color: "#666666",
  },
  itemUnread: {
    fontWeight: "700",
    color: "#111111",
  },
  itemMessage: {
    marginTop: 2,
    fontSize: FONT_SIZE.action,
    lineHeight: 22,
    color: "#666666",
  },
  itemTime: {
    marginTop: 4,
    fontSize: FONT_SIZE.caption,
    lineHeight: 16,
    color: "#999999",
  },
  unreadDot: {
    width: 10,
    height: 10,
    marginLeft: 12,
    borderRadius: 5,
    backgroundColor: "#7B20C9",
  },
  menu: {
    position: "absolute",
    top: 60,
    right: 20,
    width: 200,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    elevation: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  menuItem: {
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  menuText: {
    fontSize: FONT_SIZE.title,
    lineHeight: 22,
    color: "#111111",
  },
  menuTextDisabled: {
    color: "#BBBBBB",
  },
  menuDivider: {
    height: 1,
    backgroundColor: "#E8E8E8",
  },
});