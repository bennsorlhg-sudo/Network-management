import React, { useState } from "react";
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
import { Feather } from "@expo/vector-icons";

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
  purple: "#a78bfa",
  orange: "#f97316",
  pink: "#ec4899",
};

interface DashCard {
  id: string;
  title: string;
  value: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  sub: string;
}

const CARDS: DashCard[] = [
  {
    id: "2",
    title: "اصلاح",
    value: "0",
    icon: "tool",
    color: C.warning,
    sub: "طلبات إصلاح",
  },
  {
    id: "3",
    title: "تركيب",
    value: "0",
    icon: "cpu",
    color: C.cyan,
    sub: "طلبات تركيب",
  },
  {
    id: "4",
    title: "سحب",
    value: "0",
    icon: "git-branch",
    color: C.purple,
    sub: "طلبات سحب",
  },
  {
    id: "5",
    title: "تغيير موقع",
    value: "0",
    icon: "map-pin",
    color: C.success,
    sub: "طلبات تغيير",
  },
  {
    id: "6",
    title: "البث هوتسبوت",
    value: "0",
    icon: "wifi",
    color: C.blue,
    sub: "نقاط هوتسبوت",
  },
  {
    id: "7",
    title: "البث برودباند",
    value: "0",
    icon: "cast",
    color: C.cyan,
    sub: "خطوط برودباند",
  },
  {
    id: "8",
    title: "نقاط البيع",
    value: "0",
    icon: "shopping-bag",
    color: C.success,
    sub: "نقطة بيع",
  },
  {
    id: "9",
    title: "الانجازات",
    value: "0",
    icon: "award",
    color: C.warning,
    sub: "إنجاز مسجل",
  },
  {
    id: "10",
    title: "استهلاك الانترنت",
    value: "0",
    icon: "activity",
    color: C.danger,
    sub: "GB هذا الشهر",
  },
];

function DashboardCard({ card }: { card: DashCard }) {
  const [pressed, setPressed] = useState(false);
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.card,
        {
          backgroundColor: pressed ? C.surface : C.card,
          borderColor: card.color + "44",
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[styles.cardIconWrap, { backgroundColor: card.color + "1a" }]}>
        <Feather name={card.icon} size={20} color={card.color} />
      </View>
      <Text style={[styles.cardValue, { color: card.color }]}>{card.value}</Text>
      <Text style={styles.cardTitle} numberOfLines={2}>{card.title}</Text>
      <Text style={styles.cardSub} numberOfLines={1}>{card.sub}</Text>
      <View style={[styles.cardAccent, { backgroundColor: card.color }]} />
    </TouchableOpacity>
  );
}

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const now = new Date();
  const dateStr = now.toLocaleDateString("ar-SA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 10, borderBottomColor: C.border }]}>
        <TouchableOpacity
          onPress={() => router.replace("/")}
          style={styles.logoutBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="log-out" size={20} color={C.textSub} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.roleBadge, { backgroundColor: C.blue + "22", borderColor: C.blue + "55" }]}>
              <Text style={[styles.roleText, { color: C.blue }]}>مشرف</Text>
            </View>
            <Feather name="shield" size={15} color={C.blue} style={{ marginLeft: 8 }} />
          </View>
          <Text style={styles.headerName}>محمد هاشم الزبود</Text>
          <Text style={styles.headerDate}>{dateStr}</Text>
        </View>

        <View style={[styles.avatarWrap, { backgroundColor: C.blue + "22", borderColor: C.blue + "44" }]}>
          <Feather name="user" size={20} color={C.blue} />
        </View>
      </View>

      {/* Status bar */}
      <View style={[styles.statusBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: C.success }]} />
          <Text style={styles.statusText}>الشبكة نشطة</Text>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Feather name="wifi" size={12} color={C.cyan} />
          <Text style={[styles.statusText, { color: C.cyan, marginRight: 4 }]}>متصل</Text>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Feather name="clock" size={12} color={C.textDim} />
          <Text style={[styles.statusText, { color: C.textDim, marginRight: 4 }]}>
            {String(now.getHours()).padStart(2, "0")}:{String(now.getMinutes()).padStart(2, "0")}
          </Text>
        </View>
      </View>

      {/* Grid */}
      <ScrollView
        contentContainerStyle={[styles.grid, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>لوحة التحكم الرئيسية</Text>
        <View style={styles.cardsGrid}>
          {CARDS.map((card) => (
            <DashboardCard key={card.id} card={card} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 3,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  roleText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 12,
  },
  headerName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "#f1f5f9",
    textAlign: "center",
  },
  headerDate: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: "#475569",
    textAlign: "center",
    marginTop: 2,
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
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
  statusBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    gap: 12,
  },
  statusItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#94a3b8",
  },
  statusDivider: {
    width: 1,
    height: 13,
    backgroundColor: "#1e3050",
  },
  grid: {
    padding: 12,
  },
  sectionLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "right",
    marginBottom: 10,
    marginRight: 2,
  },
  cardsGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 9,
  },
  card: {
    width: "31.5%",
    aspectRatio: 0.88,
    borderRadius: 16,
    borderWidth: 1,
    padding: 11,
    alignItems: "flex-end",
    justifyContent: "space-between",
    overflow: "hidden",
    position: "relative",
  },
  cardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cardValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    textAlign: "right",
    lineHeight: 32,
  },
  cardTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 11,
    color: "#f1f5f9",
    textAlign: "right",
    lineHeight: 16,
  },
  cardSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 9,
    color: "#475569",
    textAlign: "right",
  },
  cardAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
});
