import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatherIcon, { FeatherIconName } from "@/components/FeatherIcon";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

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

const STORAGE_KEY = "@installation_tickets_v1";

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
  icon: FeatherIconName;
  color: string;
}[] = [
  { key: "hotspot_indoor", label: "هوتسبوت داخلي", sublabel: "تركيب داخل المبنى", icon: "wifi", color: C.cyan },
  { key: "hotspot_outdoor", label: "هوتسبوت خارجي", sublabel: "تركيب خارج المبنى", icon: "radio", color: C.blue },
  { key: "broadband", label: "برودباند", sublabel: "خط برودباند", icon: "cast", color: C.purple },
];

interface Ticket {
  id: string;
  client?: string;
  phone?: string;
  location: string;
  subscription?: string;
  mapsLink?: string;
  imageUri?: string;
  type: InstallType;
  status: TabKey;
  date: string;
}

function getTypeInfo(type: InstallType) {
  return INSTALL_TYPES.find((t) => t.key === type)!;
}

/* ─── AsyncStorage helpers ─── */
async function loadTickets(): Promise<Ticket[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function saveTickets(tickets: Ticket[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch {}
}

/* ─── Empty State ─── */
function EmptyState({ tab }: { tab: TabKey }) {
  const msgs: Record<TabKey, string> = {
    new: "لا توجد تذاكر جديدة",
    ongoing: "لا توجد تذاكر جارية",
    done: "لا توجد تذاكر مكتملة",
  };
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <FeatherIcon name="cpu" size={36} color={C.textDim} />
      </View>
      <Text style={styles.emptyText}>{msgs[tab]}</Text>
      <Text style={styles.emptyHint}>اضغط + لإضافة تذكرة تركيب جديدة</Text>
    </View>
  );
}

/* ─── Ticket Card ─── */
function TicketCard({ ticket }: { ticket: Ticket }) {
  const [pressed, setPressed] = useState(false);
  const sc = ticket.status === "new" ? C.cyan : ticket.status === "ongoing" ? C.warning : C.success;
  const ti = getTypeInfo(ticket.type);
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.ticketCard, {
        backgroundColor: pressed ? C.surface : C.card,
        borderColor: sc + "44",
        transform: [{ scale: pressed ? 0.98 : 1 }],
      }]}
    >
      <View style={styles.ticketTop}>
        <View style={[styles.statusBadge, { backgroundColor: sc + "1a", borderColor: sc + "44" }]}>
          <View style={[styles.statusDot, { backgroundColor: sc }]} />
          <Text style={[styles.statusText, { color: sc }]}>
            {ticket.status === "new" ? "جديدة" : ticket.status === "ongoing" ? "جارية" : "مكتملة"}
          </Text>
        </View>
        <View style={[styles.typePill, { backgroundColor: ti.color + "1a" }]}>
          <FeatherIcon name={ti.icon} size={11} color={ti.color} />
          <Text style={[styles.typePillText, { color: ti.color }]}>{ti.label}</Text>
        </View>
        <Text style={styles.ticketId}>#{ticket.id}</Text>
      </View>

      {ticket.client ? <Text style={styles.ticketClient}>{ticket.client}</Text> : null}

      {ticket.imageUri ? (
        <Image source={{ uri: ticket.imageUri }} style={styles.ticketImage} resizeMode="cover" />
      ) : null}

      <View style={styles.ticketDetails}>
        {ticket.phone ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailValue}>{ticket.phone}</Text>
            <FeatherIcon name="phone" size={13} color={C.textDim} />
          </View>
        ) : null}
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.location}</Text>
          <FeatherIcon name="map-pin" size={13} color={C.textDim} />
        </View>
        {ticket.subscription ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailValue}>{ticket.subscription} د.ع</Text>
            <FeatherIcon name="credit-card" size={13} color={C.textDim} />
          </View>
        ) : null}
        {ticket.mapsLink ? (
          <View style={styles.detailRow}>
            <Text style={[styles.detailValue, { color: C.blue }]} numberOfLines={1}>{ticket.mapsLink}</Text>
            <FeatherIcon name="navigation" size={13} color={C.blue} />
          </View>
        ) : null}
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{ticket.date}</Text>
          <FeatherIcon name="calendar" size={13} color={C.textDim} />
        </View>
      </View>
      <View style={[styles.ticketAccent, { backgroundColor: sc }]} />
    </TouchableOpacity>
  );
}

/* ─── Type Picker Sheet ─── */
function TypePickerSheet({ visible, onClose, onSelect }: {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: InstallType) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: (Platform.OS === "web" ? 24 : insets.bottom) + 16 }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>اختر نوع التركيب</Text>
            <TouchableOpacity onPress={onClose} style={styles.sheetClose}>
              <FeatherIcon name="x" size={18} color={C.textSub} />
            </TouchableOpacity>
          </View>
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
                <FeatherIcon name="chevron-left" size={18} color={C.textDim} />
                <View style={styles.typeRowText}>
                  <Text style={styles.typeRowLabel}>{item.label}</Text>
                  <Text style={styles.typeRowSub}>{item.sublabel}</Text>
                </View>
                <View style={[styles.typeRowIcon, { backgroundColor: item.color + "1a", borderColor: item.color + "33" }]}>
                  <FeatherIcon name={item.icon} size={22} color={item.color} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ─── Form Field ─── */
function Field({ label, icon, value, onChange, placeholder, keyboardType, multiline }: {
  label: string;
  icon: FeatherIconName;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "numeric" | "url";
  multiline?: boolean;
}) {
  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <FeatherIcon name={icon} size={14} color={C.textDim} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder ?? label}
        placeholderTextColor={C.textDim}
        keyboardType={keyboardType ?? "default"}
        multiline={multiline}
        textAlign="right"
        style={[
          styles.fieldInput,
          multiline && { height: 80, textAlignVertical: "top", paddingTop: 12 },
        ]}
      />
    </View>
  );
}

/* ─── Image Picker Field ─── */
function ImagePickerField({ imageUri, onPick }: {
  imageUri: string;
  onPick: (uri: string) => void;
}) {
  const [loading, setLoading] = useState(false);

  async function openCamera() {
    if (Platform.OS === "web") {
      Alert.alert("تنبيه", "الكاميرا غير متاحة في المتصفح، استخدم المعرض");
      return;
    }
    setLoading(true);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) { Alert.alert("تنبيه", "يجب السماح بالوصول للكاميرا"); return; }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.85,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets[0]) onPick(result.assets[0].uri);
    } finally {
      setLoading(false);
    }
  }

  async function openGallery() {
    setLoading(true);
    try {
      if (Platform.OS !== "web") {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert("تنبيه", "يجب السماح بالوصول للمعرض"); return; }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets[0]) onPick(result.assets[0].uri);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>صورة الموقع</Text>
        <FeatherIcon name="camera" size={14} color={C.textDim} />
      </View>

      {/* Preview */}
      {imageUri ? (
        <View style={styles.imagePreviewWrap}>
          <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
          <View style={styles.imageOverlay}>
            <Text style={styles.imageOverlayText}>تم اختيار الصورة</Text>
          </View>
        </View>
      ) : (
        <View style={styles.imageEmpty}>
          {loading ? (
            <ActivityIndicator color={C.cyan} size="large" />
          ) : (
            <FeatherIcon name="image" size={32} color={C.textDim} />
          )}
          <Text style={styles.imageEmptyText}>
            {loading ? "جارٍ الفتح..." : "لم يتم اختيار صورة بعد"}
          </Text>
        </View>
      )}

      {/* Buttons — row */}
      <View style={styles.imagePickerBtns}>
        {Platform.OS !== "web" && (
          <TouchableOpacity
            onPress={openCamera}
            disabled={loading}
            style={[styles.imagePickerBtn, { backgroundColor: C.cyan + "18", borderColor: C.cyan + "44" }]}
            activeOpacity={0.8}
          >
            <FeatherIcon name="camera" size={16} color={C.cyan} />
            <Text style={[styles.imagePickerBtnText, { color: C.cyan }]}>الكاميرا</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={openGallery}
          disabled={loading}
          style={[
            styles.imagePickerBtn,
            { backgroundColor: C.blue + "18", borderColor: C.blue + "44" },
            Platform.OS === "web" && { flex: 1 },
          ]}
          activeOpacity={0.8}
        >
          <FeatherIcon name="image" size={16} color={C.blue} />
          <Text style={[styles.imagePickerBtnText, { color: C.blue }]}>المعرض</Text>
        </TouchableOpacity>

        {imageUri ? (
          <TouchableOpacity
            onPress={() => onPick("")}
            style={[styles.imagePickerBtn, { backgroundColor: C.danger + "18", borderColor: C.danger + "44" }]}
            activeOpacity={0.8}
          >
            <FeatherIcon name="trash-2" size={16} color={C.danger} />
            <Text style={[styles.imagePickerBtnText, { color: C.danger }]}>حذف</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

/* ─── Form Sheet ─── */
function FormSheet({ visible, type, onClose, onSave }: {
  visible: boolean;
  type: InstallType | null;
  onClose: () => void;
  onSave: (ticket: Omit<Ticket, "id" | "status" | "date">) => void;
}) {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const [client, setClient] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [subscription, setSubscription] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [imageUri, setImageUri] = useState("");

  if (!type) return null;
  const ti = getTypeInfo(type);
  const isOutdoor = type === "hotspot_outdoor";

  function reset() {
    setClient(""); setPhone(""); setLocation("");
    setSubscription(""); setMapsLink(""); setImageUri("");
  }

  function handleClose() { reset(); onClose(); }

  function handleSave() {
    if (!isOutdoor && !client.trim()) { Alert.alert("تنبيه", "يرجى إدخال اسم العميل"); return; }
    if (!location.trim()) { Alert.alert("تنبيه", "يرجى إدخال وصف الموقع"); return; }
    onSave({
      type,
      client: !isOutdoor ? client.trim() : undefined,
      phone: !isOutdoor ? phone.trim() : undefined,
      location: location.trim(),
      subscription: !isOutdoor ? subscription.trim() : undefined,
      mapsLink: isOutdoor ? mapsLink.trim() : undefined,
      imageUri: isOutdoor && imageUri ? imageUri : undefined,
    });
    reset();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose} statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.overlay} onPress={handleClose}>
          <Pressable style={[styles.formSheet, { paddingBottom: botPad + 8 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View style={styles.formTitleRow}>
                <View style={[styles.formTitleIcon, { backgroundColor: ti.color + "1a" }]}>
                  <FeatherIcon name={ti.icon} size={16} color={ti.color} />
                </View>
                <Text style={styles.sheetTitle}>{ti.label}</Text>
              </View>
              <TouchableOpacity onPress={handleClose} style={styles.sheetClose}>
                <FeatherIcon name="x" size={18} color={C.textSub} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.formFields}>
                {!isOutdoor && (
                  <>
                    <Field label="اسم العميل" icon="user" value={client} onChange={setClient} placeholder="أدخل اسم العميل" />
                    <Field label="رقم الجوال" icon="phone" value={phone} onChange={setPhone} placeholder="07x xxxx xxxx" keyboardType="phone-pad" />
                    <Field label="وصف الموقع" icon="map-pin" value={location} onChange={setLocation} placeholder="أدخل وصف الموقع" multiline />
                    <Field label="قيمة الاشتراك" icon="credit-card" value={subscription} onChange={setSubscription} placeholder="0" keyboardType="numeric" />
                  </>
                )}
                {isOutdoor && (
                  <>
                    <Field label="وصف الموقع" icon="map-pin" value={location} onChange={setLocation} placeholder="أدخل وصف الموقع" multiline />
                    <Field label="رابط خرائط جوجل" icon="navigation" value={mapsLink} onChange={setMapsLink} placeholder="https://maps.google.com/..." keyboardType="url" />
                    <ImagePickerField imageUri={imageUri} onPick={setImageUri} />
                  </>
                )}
              </View>

              <TouchableOpacity
                onPress={handleSave}
                style={[styles.saveBtn, { backgroundColor: ti.color }]}
                activeOpacity={0.85}
              >
                <FeatherIcon name="check" size={18} color="#070f1e" />
                <Text style={styles.saveBtnText}>حفظ التذكرة</Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ─── Main Screen ─── */
export default function InstallationScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [activeTab, setActiveTab] = useState<TabKey>("new");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [formType, setFormType] = useState<InstallType | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  /* تحميل التذاكر من التخزين المحلي عند الدخول */
  useEffect(() => {
    loadTickets().then((data) => {
      setTickets(data);
      setLoading(false);
    });
  }, []);

  const filtered = tickets.filter((t) => t.status === activeTab);

  function handleTypeSelect(type: InstallType) {
    setPickerVisible(false);
    setTimeout(() => setFormType(type), 300);
  }

  async function handleSave(data: Omit<Ticket, "id" | "status" | "date">) {
    const now = new Date();
    const newTicket: Ticket = {
      ...data,
      id: String(Date.now()).slice(-6),
      status: "new",
      date: now.toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" }),
    };
    const updated = [newTicket, ...tickets];
    setTickets(updated);
    await saveTickets(updated);
    setFormType(null);
    setActiveTab("new");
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
          <FeatherIcon name="arrow-right" size={20} color={C.textSub} />
          <Text style={styles.backLabel}>رئيسية</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>التركيب</Text>
            <View style={[styles.iconWrap, { backgroundColor: C.cyan + "1a" }]}>
              <FeatherIcon name="cpu" size={17} color={C.cyan} />
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setPickerVisible(true)}
          style={[styles.addBtn, { backgroundColor: C.cyan + "1a", borderColor: C.cyan + "44" }]}
        >
          <FeatherIcon name="plus" size={22} color={C.cyan} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const count = tickets.filter((t) => t.status === tab.key).length;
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
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={C.cyan} size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <EmptyState tab={activeTab} />
          ) : (
            filtered.map((t) => <TicketCard key={t.id} ticket={t} />)
          )}
        </ScrollView>
      )}

      <TypePickerSheet
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={handleTypeSelect}
      />
      <FormSheet
        visible={!!formType}
        type={formType}
        onClose={() => setFormType(null)}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },

  header: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 10 },
  headerCenter: { flex: 1, alignItems: "center" },
  titleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  headerTitle: { fontFamily: "Cairo_700Bold", fontSize: 20, color: "#f1f5f9" },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  backBtn: { alignItems: "center", justifyContent: "center", gap: 3, minWidth: 52 },
  backLabel: { fontFamily: "Cairo_400Regular", fontSize: 10, color: "#475569" },
  addBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },

  tabsBar: { flexDirection: "row-reverse", borderBottomWidth: 1 },
  tab: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", paddingVertical: 12, gap: 6, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabLabel: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#475569" },
  tabBadge: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 10 },
  tabBadgeText: { fontFamily: "Inter_700Bold", fontSize: 11 },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: "#0f1c2e", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#1e3050", marginBottom: 4 },
  emptyText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#94a3b8" },
  emptyHint: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#475569", textAlign: "center" },

  content: { padding: 14 },

  ticketCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10, position: "relative", overflow: "hidden" },
  ticketTop: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 8, gap: 6 },
  statusBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: "Cairo_700Bold", fontSize: 11 },
  typePill: { flexDirection: "row-reverse", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  typePillText: { fontFamily: "Cairo_400Regular", fontSize: 10 },
  ticketId: { fontFamily: "Inter_400Regular", fontSize: 12, color: "#475569" },
  ticketClient: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#f1f5f9", textAlign: "right", marginBottom: 8 },
  ticketImage: { width: "100%", height: 140, borderRadius: 10, marginBottom: 10 },
  ticketDetails: { gap: 6 },
  detailRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  detailValue: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#94a3b8", flex: 1, textAlign: "right" },
  ticketAccent: { position: "absolute", bottom: 0, left: 0, right: 0, height: 3, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "flex-end" },

  sheet: { backgroundColor: "#0f1c2e", borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: "#1e3050", paddingTop: 12, paddingHorizontal: 16 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#1e3050", alignSelf: "center", marginBottom: 16 },
  sheetHeader: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  sheetTitle: { fontFamily: "Cairo_700Bold", fontSize: 18, color: "#f1f5f9" },
  sheetClose: { width: 34, height: 34, borderRadius: 10, backgroundColor: "#131f33", alignItems: "center", justifyContent: "center" },
  typeList: { backgroundColor: "#131f33", borderRadius: 16, borderWidth: 1, borderColor: "#1e3050", overflow: "hidden", marginBottom: 8 },
  typeRow: { flexDirection: "row-reverse", alignItems: "center", paddingVertical: 16, paddingHorizontal: 14, gap: 12 },
  typeRowIcon: { width: 50, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  typeRowText: { flex: 1, alignItems: "flex-end" },
  typeRowLabel: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#f1f5f9", textAlign: "right" },
  typeRowSub: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#475569", textAlign: "right", marginTop: 2 },

  formSheet: { backgroundColor: "#0f1c2e", borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: "#1e3050", paddingTop: 12, paddingHorizontal: 16, maxHeight: "92%" },
  formTitleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  formTitleIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  formFields: { gap: 14, marginBottom: 20 },

  fieldWrap: { gap: 7 },
  fieldLabelRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  fieldLabel: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#94a3b8", textAlign: "right", flex: 1 },
  fieldInput: {
    backgroundColor: "#131f33",
    borderWidth: 1,
    borderColor: "#1e3050",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "#f1f5f9",
    textAlign: "right",
  },

  imageEmpty: { backgroundColor: "#131f33", borderRadius: 12, borderWidth: 1, borderColor: "#1e3050", paddingVertical: 24, alignItems: "center", gap: 8, marginBottom: 8 },
  imageEmptyText: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#475569" },
  imagePreviewWrap: { borderRadius: 12, overflow: "hidden", marginBottom: 8, position: "relative" },
  imagePreview: { width: "100%", height: 170 },
  imageOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(7,15,30,0.6)", paddingVertical: 6, alignItems: "center" },
  imageOverlayText: { fontFamily: "Cairo_700Bold", fontSize: 12, color: "#10b981" },

  imagePickerBtns: { flexDirection: "row-reverse", gap: 10 },
  imagePickerBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 7, paddingVertical: 11, borderRadius: 12, borderWidth: 1 },
  imagePickerBtnText: { fontFamily: "Cairo_700Bold", fontSize: 13 },

  saveBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15, borderRadius: 14, marginBottom: 8 },
  saveBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#070f1e" },
});
