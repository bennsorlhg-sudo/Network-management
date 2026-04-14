import { ROW } from "@/constants/rtl";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatherIcon from "@/components/FeatherIcon";

const C = {
  bg: "#070f1e",
  surface: "#0f1c2e",
  card: "#131f33",
  border: "#1e3050",
  text: "#f1f5f9",
  textSub: "#94a3b8",
  textDim: "#475569",
  blue: "#3b82f6",
  success: "#10b981",
  warning: "#fbbf24",
  danger: "#f43f5e",
  cyan: "#22d3ee",
};

const ACTIONS = [
  { icon: "tool" as const, label: "أوامر العمل", color: C.blue },
  { icon: "alert-triangle" as const, label: "الأعطال", color: C.danger },
  { icon: "map-pin" as const, label: "المواقع", color: C.cyan },
  { icon: "clipboard" as const, label: "تقرير يومي", color: C.success },
  { icon: "camera" as const, label: "رفع صورة", color: "#a78bfa" },
  { icon: "phone" as const, label: "التواصل", color: C.warning },
];

export default function EngineerScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const now = new Date();

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      <View style={[styles.header, { paddingTop: topPad + 10, borderBottomColor: C.border }]}>
        {/* يمين — أيقونة الشخص */}
        <View style={[styles.avatarWrap, { backgroundColor: C.cyan + "22", borderColor: C.cyan + "44" }]}>
          <FeatherIcon name="user" size={22} color={C.cyan} />
        </View>

        <View style={styles.headerCenter}>
          <View style={[styles.roleBadge, { backgroundColor: C.cyan + "22", borderColor: C.cyan + "55" }]}>
            <Text style={[styles.roleText, { color: C.cyan }]}>المهندس الفني</Text>
          </View>
          <Text style={styles.headerName}>لوحة المهندس</Text>
        </View>

        {/* يسار — زر الخروج */}
        <TouchableOpacity
          onPress={() => router.replace("/")}
          style={styles.logoutBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <FeatherIcon name="log-out" size={20} color={C.textSub} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: botPad + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.welcomeCard, { backgroundColor: C.card, borderColor: C.cyan + "44" }]}>
          <View style={styles.welcomeRow}>
            <View style={[styles.wifiBox, { backgroundColor: C.cyan + "22" }]}>
              <FeatherIcon name="wifi" size={28} color={C.cyan} />
            </View>
            <View style={styles.welcomeText}>
              <Text style={styles.welcomeTitle}>مرحباً بك</Text>
              <Text style={styles.welcomeSub}>نظام إدارة الشبكة</Text>
              <View style={styles.statusRow}>
                <Text style={[styles.statusLabel, { color: C.success }]}>الشبكة: نشطة</Text>
                <View style={[styles.dotSmall, { backgroundColor: C.success }]} />
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>الخدمات المتاحة</Text>
        <View style={styles.actionsGrid}>
          {ACTIONS.map((action, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              style={[styles.actionBtn, { backgroundColor: C.card, borderColor: action.color + "44" }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + "1a" }]}>
                <FeatherIcon name={action.icon} size={26} color={action.color} />
              </View>
              <Text style={[styles.actionLabel, { color: C.text }]}>{action.label}</Text>
              <View style={[styles.actionAccent, { backgroundColor: action.color }]} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 20 }]}>آخر الأنشطة</Text>
        <View style={[styles.activityCard, { backgroundColor: C.card, borderColor: C.border }]}>
          {[
            { icon: "check-circle" as const, text: "إنهاء صيانة الجهاز #04", color: C.success, time: "10:30" },
            { icon: "alert-circle" as const, text: "تقرير عطل في القسم B", color: C.warning, time: "09:15" },
            { icon: "tool" as const, text: "أمر عمل جديد #12", color: C.blue, time: "08:00" },
          ].map((item, i) => (
            <View
              key={i}
              style={[
                styles.activityRow,
                i < 2 ? { borderBottomWidth: 1, borderBottomColor: C.border } : {},
              ]}
            >
              <Text style={[styles.activityTime, { color: C.textDim }]}>{item.time}</Text>
              <Text style={[styles.activityText, { color: C.text }]} numberOfLines={1}>{item.text}</Text>
              <View style={[styles.activityIcon, { backgroundColor: item.color + "22" }]}>
                <FeatherIcon name={item.icon} size={16} color={item.color} />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: ROW,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerCenter: { flex: 1, alignItems: "center", gap: 6 },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  roleText: { fontFamily: "Cairo_700Bold", fontSize: 13 },
  headerName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "#f1f5f9",
    textAlign: "center",
  },
  avatarWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 20,
    borderRightWidth: 4,
    borderRightColor: "#22d3ee",
  },
  welcomeRow: {
    flexDirection: ROW,
    alignItems: "center",
    gap: 14,
  },
  wifiBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeText: { flex: 1, alignItems: "flex-end" },
  welcomeTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#f1f5f9",
    textAlign: "right",
  },
  welcomeSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "#94a3b8",
    textAlign: "right",
  },
  statusRow: {
    flexDirection: ROW,
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  statusLabel: { fontFamily: "Cairo_400Regular", fontSize: 12 },
  dotSmall: { width: 7, height: 7, borderRadius: 3.5 },
  sectionLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: "#94a3b8",
    textAlign: "right",
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: ROW,
    flexWrap: "wrap",
    gap: 10,
  },
  actionBtn: {
    width: "31%",
    aspectRatio: 0.9,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    overflow: "hidden",
    position: "relative",
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 12,
    textAlign: "center",
  },
  actionAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  activityCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  activityRow: {
    flexDirection: ROW,
    alignItems: "center",
    padding: 14,
    gap: 10,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  activityText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    flex: 1,
    textAlign: "right",
  },
  activityTime: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
});
