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

type TabKey = "new" | "ongoing" | "done";

const TABS: { key: TabKey; label: string }[] = [
  { key: "new", label: "الجديدة" },
  { key: "ongoing", label: "الجارية" },
  { key: "done", label: "المكتملة" },
];

interface Ticket {
  id: string;
  client: string;
  address: string;
  phone: string;
  engineer: string;
  date: string;
  type: string;
  status: TabKey;
}

const TICKETS: Ticket[] = [];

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

function TicketCard({ ticket }: { ticket: Ticket }) {
  const [pressed, setPressed] = useState(false);
  const statusColor =
    ticket.status === "new"
      ? C.cyan
      : ticket.status === "ongoing"
      ? C.warning
      : C.success;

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
      {/* Top row */}
      <View style={styles.ticketTop}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + "1a", borderColor: statusColor + "44" }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {ticket.status === "new" ? "جديدة" : ticket.status === "ongoing" ? "جارية" : "مكتملة"}
          </Text>
        </View>
        <Text style={styles.ticketId}>#{ticket.id}</Text>
      </View>

      {/* Client name */}
      <Text style={styles.ticketClient}>{ticket.client}</Text>

      {/* Details */}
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

      {/* Bottom accent */}
      <View style={[styles.ticketAccent, { backgroundColor: statusColor }]} />
    </TouchableOpacity>
  );
}

export default function InstallationScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [activeTab, setActiveTab] = useState<TabKey>("new");

  const filtered = TICKETS.filter((t) => t.status === activeTab);

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 10, borderBottomColor: C.border }]}>
        {/* يمين — زر الرجوع */}
        <TouchableOpacity
          onPress={() => router.replace("/admin")}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="arrow-right" size={20} color={C.textSub} />
          <Text style={styles.backLabel}>رئيسية</Text>
        </TouchableOpacity>

        {/* وسط — العنوان */}
        <View style={styles.headerCenter}>
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>التركيب</Text>
            <View style={[styles.iconWrap, { backgroundColor: C.cyan + "1a" }]}>
              <Feather name="cpu" size={17} color={C.cyan} />
            </View>
          </View>
        </View>

        {/* يسار — زر الإضافة */}
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: C.cyan + "1a", borderColor: C.cyan + "44" }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="plus" size={20} color={C.cyan} />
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
          filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </ScrollView>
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
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#f1f5f9",
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 52,
  },
  backLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 10,
    color: "#475569",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Tabs */
  tabsBar: {
    flexDirection: "row-reverse",
    borderBottomWidth: 1,
  },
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
  tabLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: "#475569",
  },
  tabBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 10,
  },
  tabBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
  },

  /* Empty */
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "#0f1c2e",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#1e3050",
    marginBottom: 4,
  },
  emptyText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#94a3b8",
  },
  emptyHint: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#475569",
    textAlign: "center",
  },

  /* Content */
  content: {
    padding: 14,
  },

  /* Ticket Card */
  ticketCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    position: "relative",
    overflow: "hidden",
  },
  ticketTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 11,
  },
  ticketId: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "#475569",
  },
  ticketClient: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#f1f5f9",
    textAlign: "right",
    marginBottom: 10,
  },
  ticketDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  detailValue: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#94a3b8",
    flex: 1,
    textAlign: "right",
  },
  ticketAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
});
