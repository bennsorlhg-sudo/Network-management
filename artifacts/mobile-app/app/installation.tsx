import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  Pressable,
  Animated,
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
};

type TabKey = "new" | "ongoing" | "done";
type InstallType = "hotspot_indoor" | "hotspot_outdoor" | "broadband";

const TABS: { key: TabKey; label: string }[] = [
  { key: "new", label: "الجديدة" },
  { key: "ongoing", label: "الجارية" },
  { key: "done", label: "المكتملة" },
];

const INSTALL_TYPES: {
  key: InstallType;
  label: string;
  sublabel: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}[] = [
  {
    key: "hotspot_indoor",
    label: "هوتسبوت داخلي",
    sublabel: "تركيب داخل المبنى",
    icon: "wifi",
    color: C.cyan,
  },
  {
    key: "hotspot_outdoor",
    label: "هوتسبوت خارجي",
    sublabel: "تركيب خارج المبنى",
    icon: "radio",
    color: C.blue,
  },
  {
    key: "broadband",
    label: "برودباند",
    sublabel: "خط برودباند",
    icon: "cast",
    color: C.purple,
  },
];

interface Ticket {
  id: string;
  client: string;
  address: string;
  phone: string;
  engineer: string;
  date: string;
  type: InstallType;
  status: TabKey;
}

const TICKETS: Ticket[] = [];

/* ─── Empty State ─── */
function EmptyState({ tab }: { tab: TabKey }) {
  const messages: Record<TabKey, string> = {
    new: "لا توجد تذاكر جديدة",
    ongoing: "لا توجد تذاكر جارية",
    done: "لا توجد تذاكر مكتملة",
  };
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <Feather name="cpu" size={36} color={C.textDim} />
      </View>
      <Text style={styles.emptyText}>{messages[tab]}</Text>
      <Text style={styles.emptyHint}>اضغط + لإضافة تذكرة تركيب جديدة</Text>
    </View>
  );
}

/* ─── Ticket Card ─── */
function TicketCard({ ticket }: { ticket: Ticket }) {
  const [pressed, setPressed] = useState(false);
  const statusColor =
    ticket.status === "new" ? C.cyan : ticket.status === "ongoing" ? C.warning : C.success;

  const typeInfo = INSTALL_TYPES.find((t) => t.key === ticket.type)!;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.ticketCard,
        {
          backgroundColor: pressed ? C.surface : C.card,
          borderColor: statusColor + "44",
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.ticketTop}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + "1a", borderColor: statusColor + "44" }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {ticket.status === "new" ? "جديدة" : ticket.status === "ongoing" ? "جارية" : "مكتملة"}
          </Text>
        </View>
        <View style={[styles.typePill, { backgroundColor: typeInfo.color + "1a" }]}>
          <Feather name={typeInfo.icon} size={11} color={typeInfo.color} />
          <Text style={[styles.typePillText, { color: typeInfo.color }]}>{typeInfo.label}</Text>
        </View>
        <Text style={styles.ticketId}>#{ticket.id}</Text>
      </View>
      <Text style={styles.ticketClient}>{ticket.client}</Text>
      <View style={styles.ticketDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.address}</Text>
          <Feather name="map-pin" size={13} color={C.textDim} />
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.phone}</Text>
          <Feather name="phone" size={13} color={C.textDim} />
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.engineer}</Text>
          <Feather name="user" size={13} color={C.textDim} />
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.date}</Text>
          <Feather name="calendar" size={13} color={C.textDim} />
        </View>
      </View>
      <View style={[styles.ticketAccent, { backgroundColor: statusColor }]} />
    </TouchableOpacity>
  );
}

/* ─── Type Picker Sheet ─── */
function TypePickerSheet({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: InstallType) => void;
}) {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.sheetOverlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: botPad + 16 }]}>
          {/* Handle */}
          <View style={styles.sheetHandle} />

          {/* Title */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>اختر نوع التركيب</Text>
            <TouchableOpacity onPress={onClose} style={styles.sheetClose}>
              <Feather name="x" size={18} color={C.textSub} />
            </TouchableOpacity>
          </View>

          {/* Options */}
          <View style={styles.typeList}>
            {INSTALL_TYPES.map((item, idx) => (
              <TouchableOpacity
                key={item.key}
                onPress={() => onSelect(item.key)}
                activeOpacity={0.8}
                style={[
                  styles.typeRow,
                  idx < INSTALL_TYPES.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.border },
                ]}
              >
                {/* Arrow */}
                <Feather name="chevron-left" size={18} color={C.textDim} />

                {/* Text */}
                <View style={styles.typeRowText}>
                  <Text style={styles.typeRowLabel}>{item.label}</Text>
                  <Text style={styles.typeRowSub}>{item.sublabel}</Text>
                </View>

                {/* Icon */}
                <View style={[styles.typeRowIcon, { backgroundColor: item.color + "1a", borderColor: item.color + "33" }]}>
                  <Feather name={item.icon} size={22} color={item.color} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ─── Main Screen ─── */
export default function InstallationScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [activeTab, setActiveTab] = useState<TabKey>("new");
  const [sheetVisible, setSheetVisible] = useState(false);
  const [selectedType, setSelectedType] = useState<InstallType | null>(null);

  const filtered = TICKETS.filter((t) => t.status === activeTab);

  function handleTypeSelect(type: InstallType) {
    setSelectedType(type);
    setSheetVisible(false);
    // TODO: open form screen for the selected type
  }

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 10, borderBottomColor: C.border }]}>
        <TouchableOpacity
          onPress={() => router.replace("/admin")}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="arrow-right" size={20} color={C.textSub} />
          <Text style={styles.backLabel}>رئيسية</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>التركيب</Text>
            <View style={[styles.iconWrap, { backgroundColor: C.cyan + "1a" }]}>
              <Feather name="cpu" size={17} color={C.cyan} />
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setSheetVisible(true)}
          style={[styles.addBtn, { backgroundColor: C.cyan + "1a", borderColor: C.cyan + "44" }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="plus" size={22} color={C.cyan} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const count = TICKETS.filter((t) => t.status === tab.key).length;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, active && { borderBottomColor: C.cyan }]}
            >
              <Text style={[styles.tabLabel, active && { color: C.cyan }]}>{tab.label}</Text>
              {count > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: C.cyan + "22" }]}>
                  <Text style={[styles.tabBadgeText, { color: C.cyan }]}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <EmptyState tab={activeTab} />
        ) : (
          filtered.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)
        )}
      </ScrollView>

      {/* Type Picker Sheet */}
      <TypePickerSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        onSelect={handleTypeSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  /* Header */
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerCenter: { flex: 1, alignItems: "center" },
  titleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  headerTitle: { fontFamily: "Cairo_700Bold", fontSize: 20, color: "#f1f5f9" },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  backBtn: { alignItems: "center", justifyContent: "center", gap: 3, minWidth: 52 },
  backLabel: { fontFamily: "Cairo_400Regular", fontSize: 10, color: "#475569" },
  addBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },

  /* Tabs */
  tabsBar: { flexDirection: "row-reverse", borderBottomWidth: 1 },
  tab: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabLabel: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#475569" },
  tabBadge: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 10 },
  tabBadgeText: { fontFamily: "Inter_700Bold", fontSize: 11 },

  /* Empty */
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: "#0f1c2e", alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "#1e3050", marginBottom: 4,
  },
  emptyText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#94a3b8" },
  emptyHint: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#475569", textAlign: "center" },

  /* Content */
  content: { padding: 14 },

  /* Ticket Card */
  ticketCard: {
    borderRadius: 16, borderWidth: 1, padding: 14,
    marginBottom: 10, position: "relative", overflow: "hidden",
  },
  ticketTop: {
    flexDirection: "row-reverse", alignItems: "center",
    justifyContent: "space-between", marginBottom: 8, gap: 6,
  },
  statusBadge: {
    flexDirection: "row-reverse", alignItems: "center", gap: 5,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: "Cairo_700Bold", fontSize: 11 },
  typePill: {
    flexDirection: "row-reverse", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  typePillText: { fontFamily: "Cairo_400Regular", fontSize: 10 },
  ticketId: { fontFamily: "Inter_400Regular", fontSize: 12, color: "#475569" },
  ticketClient: {
    fontFamily: "Cairo_700Bold", fontSize: 16, color: "#f1f5f9",
    textAlign: "right", marginBottom: 10,
  },
  ticketDetails: { gap: 6 },
  detailRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  detailValue: {
    fontFamily: "Cairo_400Regular", fontSize: 12,
    color: "#94a3b8", flex: 1, textAlign: "right",
  },
  ticketAccent: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 3,
    borderBottomLeftRadius: 16, borderBottomRightRadius: 16,
  },

  /* Sheet */
  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#0f1c2e",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: "#1e3050",
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: "#1e3050",
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sheetTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: "#f1f5f9",
  },
  sheetClose: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: "#131f33",
    alignItems: "center", justifyContent: "center",
  },
  typeList: {
    backgroundColor: "#131f33",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1e3050",
    overflow: "hidden",
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 14,
    gap: 12,
  },
  typeRowIcon: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1,
  },
  typeRowText: { flex: 1, alignItems: "flex-end" },
  typeRowLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: "#f1f5f9",
    textAlign: "right",
  },
  typeRowSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#475569",
    textAlign: "right",
    marginTop: 2,
  },
});
