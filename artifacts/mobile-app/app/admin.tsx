import { ROW } from "@/constants/rtl";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatherIcon, { FeatherIconName } from "@/components/FeatherIcon";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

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
  icon: FeatherIconName;
  color: string;
  sub: string;
  route?: string;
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
    route: "/installation",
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
    route: "/pos",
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
      onPress={() => card.route && router.push(card.route as any)}
      style={[
        styles.card,
        {
          backgroundColor: pressed ? C.surface : C.card,
          borderColor: card.color + "44",
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={styles.cardTopRow}>
        <View style={[styles.cardIconWrap, { backgroundColor: card.color + "1a" }]}>
          <FeatherIcon name={card.icon} size={20} color={card.color} />
        </View>
        {card.route && (
          <FeatherIcon name="chevron-left" size={13} color={card.color + "88"} />
        )}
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

  const [posCount, setPosCount]             = useState(0);
  const [installCount, setInstallCount]     = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function loadCounts() {
        try {
          const res = await fetch(`${API_BASE}/pos`);
          if (res.ok) {
            const arr = await res.json();
            setPosCount(Array.isArray(arr) ? arr.length : 0);
          }
        } catch {}
        try {
          const instRaw = await AsyncStorage.getItem("@installation_tickets_v1");
          const instArr = instRaw ? JSON.parse(instRaw) : [];
          setInstallCount(Array.isArray(instArr) ? instArr.length : 0);
        } catch {}
      }
      loadCounts();
    }, [])
  );

  const dynamicCards = CARDS.map((card) => {
    if (card.id === "8") return { ...card, value: String(posCount),     sub: posCount === 1 ? "نقطة بيع" : "نقاط بيع" };
    if (card.id === "3") return { ...card, value: String(installCount), sub: installCount === 1 ? "طلب تركيب" : "طلبات تركيب" };
    return card;
  });

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 10, borderBottomColor: C.border }]}>
        {/* يمين — أيقونة الشخص (أول عنصر = يظهر على اليمين مع row-reverse) */}
        <View style={[styles.avatarWrap, { backgroundColor: C.blue + "22", borderColor: C.blue + "44" }]}>
          <FeatherIcon name="user" size={22} color={C.blue} />
        </View>

        {/* وسط — العنوان والاسم */}
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>مسجل المشرف</Text>
          <Text style={styles.headerName}>محمد هاشم الزبود</Text>
        </View>

        {/* يسار — زر الخروج (آخر عنصر = يظهر على اليسار مع row-reverse) */}
        <TouchableOpacity
          onPress={() => router.replace("/")}
          style={styles.logoutBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <FeatherIcon name="log-out" size={20} color={C.textSub} />
          <Text style={styles.logoutLabel}>خروج</Text>
        </TouchableOpacity>
      </View>

      {/* Grid */}
      <ScrollView
        contentContainerStyle={[styles.grid, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>لوحة التحكم الرئيسية</Text>
        <View style={styles.cardsGrid}>
          {dynamicCards.map((card) => (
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
    flexDirection: ROW,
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
  headerTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  headerName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: "#f1f5f9",
    textAlign: "center",
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutBtn: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 48,
  },
  logoutLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 10,
    color: "#475569",
  },
  statusBar: {
    flexDirection: ROW,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    gap: 12,
  },
  statusItem: {
    flexDirection: ROW,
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
    flexDirection: ROW,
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
  cardTopRow: {
    flexDirection: ROW,
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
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
