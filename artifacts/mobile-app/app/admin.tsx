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
};

interface DashCard {
  id: string;
  title: string;
  value: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  sub?: string;
}

const CARDS: DashCard[] = [
  { id: "1", title: "إجمالي الأجهزة", value: "س", icon: "server", color: C.blue, sub: "جهاز متصل" },
  { id: "2", title: "الأجهزة النشطة", value: "س", icon: "activity", color: C.success, sub: "يعمل الآن" },
  { id: "3", title: "الأعطال المفتوحة", value: "س", icon: "alert-triangle", color: C.danger, sub: "طلب صيانة" },
  { id: "4", title: "عدد المستخدمين", value: "س", icon: "users", color: C.cyan, sub: "مستخدم مسجل" },
  { id: "5", title: "الأجهزة المعطلة", value: "س", icon: "wifi-off", color: C.warning, sub: "غير متصل" },
  { id: "6", title: "الطلبات المعلقة", value: "س", icon: "clock", color: "#a78bfa", sub: "قيد المراجعة" },
  { id: "7", title: "المشاريع النشطة", value: "س", icon: "layers", color: C.cyan, sub: "مشروع جارٍ" },
  { id: "8", title: "التقارير اليومية", value: "س", icon: "file-text", color: C.success, sub: "تقرير اليوم" },
  { id: "9", title: "التحديثات الجديدة", value: "س", icon: "refresh-cw", color: C.blue, sub: "تحديث معلق" },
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
        <Feather name={card.icon} size={22} color={card.color} />
      </View>
      <Text style={[styles.cardValue, { color: card.color }]}>{card.value}</Text>
      <Text style={styles.cardTitle}>{card.title}</Text>
      {card.sub ? (
        <Text style={styles.cardSub}>{card.sub}</Text>
      ) : null}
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
            <Feather name="shield" size={16} color={C.blue} style={{ marginLeft: 8 }} />
          </View>
          <Text style={styles.headerName}>محمد هاشم الزبود</Text>
          <Text style={styles.headerDate}>{dateStr}</Text>
        </View>

        <View style={[styles.avatarWrap, { backgroundColor: C.blue + "22", borderColor: C.blue + "44" }]}>
          <Feather name="user" size={22} color={C.blue} />
        </View>
      </View>

      <View style={[styles.statusBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: C.success }]} />
          <Text style={styles.statusText}>الشبكة نشطة</Text>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Feather name="wifi" size={13} color={C.cyan} />
          <Text style={[styles.statusText, { color: C.cyan, marginRight: 4 }]}>متصل</Text>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Feather name="clock" size={13} color={C.textDim} />
          <Text style={[styles.statusText, { color: C.textDim, marginRight: 4 }]}>
            {now.getHours()}:{String(now.getMinutes()).padStart(2, "0")}
          </Text>
        </View>
      </View>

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
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 4,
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
    fontSize: 18,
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
  statusBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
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
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#94a3b8",
  },
  statusDivider: {
    width: 1,
    height: 14,
    backgroundColor: "#1e3050",
  },
  grid: {
    padding: 14,
  },
  sectionLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: "#94a3b8",
    textAlign: "right",
    marginBottom: 12,
    marginRight: 2,
  },
  cardsGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 10,
  },
  card: {
    width: "31.5%",
    aspectRatio: 0.9,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    alignItems: "flex-end",
    justifyContent: "space-between",
    overflow: "hidden",
    position: "relative",
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    textAlign: "right",
    lineHeight: 34,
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
    fontSize: 10,
    color: "#475569",
    textAlign: "right",
  },
  cardAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
});
