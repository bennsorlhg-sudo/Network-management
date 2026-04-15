import { ROW } from "@/constants/rtl";
import React, { useState, useEffect, useCallback } from "react";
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
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatherIcon, { FeatherIconName } from "@/components/FeatherIcon";
import * as Clipboard from "expo-clipboard";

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

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

type TabKey = "all" | "debt" | "cash";

const TABS: { key: TabKey; label: string; icon: FeatherIconName }[] = [
  { key: "all",  label: "الكل",              icon: "grid"         },
  { key: "debt", label: "الذي عليه مديونية", icon: "alert-circle" },
  { key: "cash", label: "النقد",             icon: "check-circle" },
];

interface POSPoint {
  id: string;
  posName: string;
  ownerName: string;
  ownerPhone: string;
  location: string;
  mapsLink: string;
  debt: number;
  date: string;
}

/* ─── API helpers ─── */
function dbToPoint(r: any): POSPoint {
  const d = r.createdAt ? new Date(r.createdAt) : new Date();
  return {
    id:         String(r.id),
    posName:    r.posName    ?? r.pos_name    ?? "",
    ownerName:  r.ownerName  ?? r.owner_name  ?? "",
    ownerPhone: r.ownerPhone ?? r.owner_phone ?? "",
    location:   r.location   ?? "",
    mapsLink:   r.mapsLink   ?? r.maps_link   ?? "",
    debt:       Number(r.debt) || 0,
    date:       d.toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" }),
  };
}

async function fetchPoints(): Promise<POSPoint[]> {
  const res = await fetch(`${API_BASE}/pos`);
  if (!res.ok) throw new Error("fetch failed");
  const data = await res.json();
  return (data as any[]).map(dbToPoint).reverse();
}

async function apiCreate(data: Omit<POSPoint, "id" | "date">): Promise<POSPoint> {
  const res = await fetch(`${API_BASE}/pos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("create failed");
  return dbToPoint(await res.json());
}

async function apiUpdate(point: POSPoint): Promise<POSPoint> {
  const res = await fetch(`${API_BASE}/pos/${point.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      posName:    point.posName,
      ownerName:  point.ownerName,
      ownerPhone: point.ownerPhone,
      location:   point.location,
      mapsLink:   point.mapsLink,
      debt:       point.debt,
    }),
  });
  if (!res.ok) throw new Error("update failed");
  return dbToPoint(await res.json());
}

async function apiDelete(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/pos/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("delete failed");
}

/* ─── helpers ─── */
function isDebt(p: POSPoint) { return p.debt > 0; }
function formatDebt(n: number) { return n.toLocaleString("ar-IQ") + " د.ع"; }

/* ─── Copy helper ─── */
async function copyText(text: string, label: string) {
  try {
    await Clipboard.setStringAsync(text);
    Alert.alert("تم النسخ", `تم نسخ ${label} بنجاح ✓`, [{ text: "حسناً" }]);
  } catch {}
}

/* ─── Empty State ─── */
function EmptyState({ tab }: { tab: TabKey }) {
  const msgs: Record<TabKey, string> = {
    all:  "لا توجد نقاط بيع مضافة",
    debt: "لا توجد نقاط عليها مديونية",
    cash: "لا توجد نقاط نقدية",
  };
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <FeatherIcon name="shopping-bag" size={36} color={C.textDim} />
      </View>
      <Text style={styles.emptyText}>{msgs[tab]}</Text>
      <Text style={styles.emptyHint}>اضغط + لإضافة نقطة بيع جديدة</Text>
    </View>
  );
}

/* ─── POS Card ─── */
function POSCard({
  point,
  onDelete,
  onEdit,
}: {
  point: POSPoint;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const hasDebt = isDebt(point);
  const accentColor = hasDebt ? C.danger : C.success;

  function handleCall() {
    const tel = `tel:${point.ownerPhone.replace(/\s/g, "")}`;
    Linking.openURL(tel).catch(() =>
      Alert.alert("خطأ", "لا يمكن فتح تطبيق الاتصال")
    );
  }

  function handleMap() {
    if (!point.mapsLink) return;
    const raw = point.mapsLink.trim();

    let url: string;
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      url = raw;
    } else {
      // Plus Code أو عنوان نصي — نحوّله لدبوس في Google Maps
      // نستخدم /maps/place/ لأنه يضع دبوساً محدداً بدلاً من قائمة بحث
      const encoded = encodeURIComponent(raw);
      url = `https://www.google.com/maps/place/${encoded}`;
    }

    Linking.openURL(url).catch(() =>
      Alert.alert("خطأ", "لا يمكن فتح الخريطة")
    );
  }

  function confirmDelete() {
    Alert.alert(
      "حذف نقطة البيع",
      `هل تريد حذف "${point.posName}"؟`,
      [
        { text: "إلغاء", style: "cancel" },
        { text: "حذف", style: "destructive", onPress: onDelete },
      ]
    );
  }

  return (
    <View style={[styles.posCard, { borderColor: accentColor + "44" }]}>
      {/* Top row */}
      <View style={styles.cardTop}>
        <View style={[styles.debtBadge, { backgroundColor: accentColor + "18", borderColor: accentColor + "44" }]}>
          <FeatherIcon name={hasDebt ? "alert-circle" : "check-circle"} size={12} color={accentColor} />
          <Text style={[styles.debtBadgeText, { color: accentColor }]}>
            {hasDebt ? "مديونية" : "نقد"}
          </Text>
        </View>
        <Text style={styles.cardId}>#{point.id}</Text>
      </View>

      {/* POS Name */}
      <Text style={styles.posName}>{point.posName}</Text>

      {/* Details */}
      <View style={styles.cardDetails}>
        {/* Owner name */}
        <View style={styles.detailRow}>
          <Text style={styles.detailValue}>{point.ownerName}</Text>
          <FeatherIcon name="user" size={13} color={C.textDim} />
        </View>

        {/* Phone + copy */}
        <View style={styles.detailRow}>
          <View style={styles.detailWithCopy}>
            <TouchableOpacity
              onPress={() => copyText(point.ownerPhone, "رقم الجوال")}
              style={styles.copyBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <FeatherIcon name="copy" size={12} color={C.blue} />
            </TouchableOpacity>
            <Text style={[styles.detailValue, { color: C.text }]}>{point.ownerPhone}</Text>
          </View>
          <FeatherIcon name="phone" size={13} color={C.textDim} />
        </View>

        {/* Location + copy */}
        <View style={styles.detailRow}>
          <View style={styles.detailWithCopy}>
            <TouchableOpacity
              onPress={() => copyText(point.location, "وصف الموقع")}
              style={styles.copyBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <FeatherIcon name="copy" size={12} color={C.blue} />
            </TouchableOpacity>
            <Text style={[styles.detailValue, { flex: 1 }]} numberOfLines={2}>{point.location}</Text>
          </View>
          <FeatherIcon name="map-pin" size={13} color={C.textDim} />
        </View>
      </View>

      {/* Debt amount */}
      {hasDebt && (
        <View style={[styles.debtRow, { backgroundColor: C.danger + "10", borderColor: C.danger + "33" }]}>
          <Text style={[styles.debtAmount, { color: C.danger }]}>{formatDebt(point.debt)}</Text>
          <Text style={styles.debtLabel}>المبلغ المترتب</Text>
        </View>
      )}

      {/* Date */}
      <View style={styles.cardDate}>
        <FeatherIcon name="calendar" size={11} color={C.textDim} />
        <Text style={styles.cardDateText}>{point.date}</Text>
      </View>

      {/* ─── Action Buttons ─── */}
      <View style={styles.actionRow}>
        {/* حذف */}
        <TouchableOpacity
          onPress={confirmDelete}
          style={[styles.actionBtn, { backgroundColor: C.danger + "18", borderColor: C.danger + "44" }]}
          activeOpacity={0.75}
        >
          <FeatherIcon name="trash-2" size={15} color={C.danger} />
          <Text style={[styles.actionLabel, { color: C.danger }]}>حذف</Text>
        </TouchableOpacity>

        {/* تعديل */}
        <TouchableOpacity
          onPress={onEdit}
          style={[styles.actionBtn, { backgroundColor: C.blue + "18", borderColor: C.blue + "44" }]}
          activeOpacity={0.75}
        >
          <FeatherIcon name="edit-2" size={15} color={C.blue} />
          <Text style={[styles.actionLabel, { color: C.blue }]}>تعديل</Text>
        </TouchableOpacity>

        {/* اتصال */}
        <TouchableOpacity
          onPress={handleCall}
          style={[styles.actionBtn, { backgroundColor: C.success + "18", borderColor: C.success + "44" }]}
          activeOpacity={0.75}
        >
          <FeatherIcon name="phone-call" size={15} color={C.success} />
          <Text style={[styles.actionLabel, { color: C.success }]}>اتصال</Text>
        </TouchableOpacity>

        {/* خريطة — يظهر فقط إذا كان هناك رابط */}
        {!!point.mapsLink && (
          <TouchableOpacity
            onPress={handleMap}
            style={[styles.actionBtn, { backgroundColor: C.cyan + "18", borderColor: C.cyan + "44" }]}
            activeOpacity={0.75}
          >
            <FeatherIcon name="map" size={15} color={C.cyan} />
            <Text style={[styles.actionLabel, { color: C.cyan }]}>خريطة</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.cardAccent, { backgroundColor: accentColor }]} />
    </View>
  );
}

/* ─── Form Field ─── */
function Field({ label, icon, value, onChange, placeholder, keyboardType, multiline, optional }: {
  label: string;
  icon: FeatherIconName;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "numeric" | "url";
  multiline?: boolean;
  optional?: boolean;
}) {
  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabelRow}>
        {optional && <Text style={styles.optionalTag}>اختياري</Text>}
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
          multiline && { height: 72, textAlignVertical: "top", paddingTop: 10 },
        ]}
      />
    </View>
  );
}

/* ─── Add Form Sheet ─── */
function AddFormSheet({ visible, onClose, onSave }: {
  visible: boolean;
  onClose: () => void;
  onSave: (point: Omit<POSPoint, "id" | "date">) => void;
}) {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const [posName, setPosName]       = useState("");
  const [ownerName, setOwnerName]   = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [location, setLocation]     = useState("");
  const [mapsLink, setMapsLink]     = useState("");
  const [debtStr, setDebtStr]       = useState("");

  function reset() { setPosName(""); setOwnerName(""); setOwnerPhone(""); setLocation(""); setMapsLink(""); setDebtStr(""); }
  function handleClose() { reset(); onClose(); }

  function handleSave() {
    if (!posName.trim())    { Alert.alert("تنبيه", "يرجى إدخال اسم نقطة البيع");   return; }
    if (!ownerName.trim())  { Alert.alert("تنبيه", "يرجى إدخال اسم صاحب النقطة"); return; }
    if (!ownerPhone.trim()) { Alert.alert("تنبيه", "يرجى إدخال رقم الجوال");       return; }
    if (!location.trim())   { Alert.alert("تنبيه", "يرجى إدخال وصف الموقع");       return; }
    const debt = parseFloat(debtStr.replace(/,/g, "")) || 0;
    onSave({ posName: posName.trim(), ownerName: ownerName.trim(), ownerPhone: ownerPhone.trim(), location: location.trim(), mapsLink: mapsLink.trim(), debt });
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
                <View style={[styles.formTitleIcon, { backgroundColor: C.success + "1a" }]}>
                  <FeatherIcon name="shopping-bag" size={16} color={C.success} />
                </View>
                <Text style={styles.sheetTitle}>إضافة نقطة بيع</Text>
              </View>
              <TouchableOpacity onPress={handleClose} style={styles.sheetClose}>
                <FeatherIcon name="x" size={18} color={C.textSub} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.formFields}>
                <Field label="اسم نقطة البيع"    icon="shopping-bag" value={posName}    onChange={setPosName}    placeholder="أدخل اسم نقطة البيع" />
                <Field label="اسم صاحب النقطة"   icon="user"         value={ownerName}  onChange={setOwnerName}  placeholder="أدخل اسم الصاحب" />
                <Field label="رقم الجوال"         icon="phone"        value={ownerPhone} onChange={setOwnerPhone} placeholder="07x xxxx xxxx" keyboardType="phone-pad" />
                <Field label="وصف الموقع"         icon="map-pin"      value={location}   onChange={setLocation}   placeholder="أدخل وصف الموقع" multiline />
                <Field label="رابط خرائط الموقع" icon="navigation"   value={mapsLink}   onChange={setMapsLink}   placeholder="https://maps.google.com/..." keyboardType="url" optional />
                <View style={styles.fieldWrap}>
                  <View style={styles.fieldLabelRow}>
                    <Text style={styles.optionalTag}>اختياري — إذا ترك فارغاً يُحفظ نقداً</Text>
                    <Text style={styles.fieldLabel}>مبلغ المديونية</Text>
                    <FeatherIcon name="alert-circle" size={14} color={C.textDim} />
                  </View>
                  <TextInput
                    value={debtStr}
                    onChangeText={setDebtStr}
                    placeholder="0"
                    placeholderTextColor={C.textDim}
                    keyboardType="numeric"
                    textAlign="right"
                    style={[styles.fieldInput, !debtStr && { borderColor: C.border }, debtStr && parseFloat(debtStr) > 0 && { borderColor: C.danger + "66" }]}
                  />
                  {debtStr && parseFloat(debtStr) > 0 ? (
                    <View style={[styles.debtPreview, { backgroundColor: C.danger + "10", borderColor: C.danger + "33" }]}>
                      <FeatherIcon name="alert-circle" size={13} color={C.danger} />
                      <Text style={[styles.debtPreviewText, { color: C.danger }]}>سيُحفظ كمديونية: {formatDebt(parseFloat(debtStr))}</Text>
                    </View>
                  ) : (
                    <View style={[styles.debtPreview, { backgroundColor: C.success + "10", borderColor: C.success + "33" }]}>
                      <FeatherIcon name="check-circle" size={13} color={C.success} />
                      <Text style={[styles.debtPreviewText, { color: C.success }]}>سيُحفظ في النقد</Text>
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity onPress={handleSave} style={styles.saveBtn} activeOpacity={0.85}>
                <FeatherIcon name="check" size={18} color="#070f1e" />
                <Text style={styles.saveBtnText}>حفظ نقطة البيع</Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ─── Edit Form Sheet ─── */
function EditFormSheet({ visible, point, onClose, onSave }: {
  visible: boolean;
  point: POSPoint | null;
  onClose: () => void;
  onSave: (updated: POSPoint) => void;
}) {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const [posName, setPosName]       = useState("");
  const [ownerName, setOwnerName]   = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [location, setLocation]     = useState("");
  const [mapsLink, setMapsLink]     = useState("");
  const [debtStr, setDebtStr]       = useState("");

  useEffect(() => {
    if (point) {
      setPosName(point.posName);
      setOwnerName(point.ownerName);
      setOwnerPhone(point.ownerPhone);
      setLocation(point.location);
      setMapsLink(point.mapsLink);
      setDebtStr(point.debt > 0 ? String(point.debt) : "");
    }
  }, [point]);

  function handleSave() {
    if (!posName.trim())    { Alert.alert("تنبيه", "يرجى إدخال اسم نقطة البيع");   return; }
    if (!ownerName.trim())  { Alert.alert("تنبيه", "يرجى إدخال اسم صاحب النقطة"); return; }
    if (!ownerPhone.trim()) { Alert.alert("تنبيه", "يرجى إدخال رقم الجوال");       return; }
    if (!location.trim())   { Alert.alert("تنبيه", "يرجى إدخال وصف الموقع");       return; }
    if (!point) return;
    const debt = parseFloat(debtStr.replace(/,/g, "")) || 0;
    onSave({ ...point, posName: posName.trim(), ownerName: ownerName.trim(), ownerPhone: ownerPhone.trim(), location: location.trim(), mapsLink: mapsLink.trim(), debt });
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.overlay} onPress={onClose}>
          <Pressable style={[styles.formSheet, { paddingBottom: botPad + 8 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View style={styles.formTitleRow}>
                <View style={[styles.formTitleIcon, { backgroundColor: C.blue + "1a" }]}>
                  <FeatherIcon name="edit-2" size={16} color={C.blue} />
                </View>
                <Text style={styles.sheetTitle}>تعديل نقطة البيع</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.sheetClose}>
                <FeatherIcon name="x" size={18} color={C.textSub} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.formFields}>
                <Field label="اسم نقطة البيع"    icon="shopping-bag" value={posName}    onChange={setPosName} />
                <Field label="اسم صاحب النقطة"   icon="user"         value={ownerName}  onChange={setOwnerName} />
                <Field label="رقم الجوال"         icon="phone"        value={ownerPhone} onChange={setOwnerPhone} keyboardType="phone-pad" />
                <Field label="وصف الموقع"         icon="map-pin"      value={location}   onChange={setLocation}   multiline />
                <Field label="رابط خرائط الموقع" icon="navigation"   value={mapsLink}   onChange={setMapsLink}   keyboardType="url" optional />
                <View style={styles.fieldWrap}>
                  <View style={styles.fieldLabelRow}>
                    <Text style={styles.optionalTag}>اختياري</Text>
                    <Text style={styles.fieldLabel}>مبلغ المديونية</Text>
                    <FeatherIcon name="alert-circle" size={14} color={C.textDim} />
                  </View>
                  <TextInput
                    value={debtStr}
                    onChangeText={setDebtStr}
                    placeholder="0"
                    placeholderTextColor={C.textDim}
                    keyboardType="numeric"
                    textAlign="right"
                    style={[styles.fieldInput, !debtStr && { borderColor: C.border }, debtStr && parseFloat(debtStr) > 0 && { borderColor: C.danger + "66" }]}
                  />
                  {debtStr && parseFloat(debtStr) > 0 ? (
                    <View style={[styles.debtPreview, { backgroundColor: C.danger + "10", borderColor: C.danger + "33" }]}>
                      <FeatherIcon name="alert-circle" size={13} color={C.danger} />
                      <Text style={[styles.debtPreviewText, { color: C.danger }]}>مديونية: {formatDebt(parseFloat(debtStr))}</Text>
                    </View>
                  ) : (
                    <View style={[styles.debtPreview, { backgroundColor: C.success + "10", borderColor: C.success + "33" }]}>
                      <FeatherIcon name="check-circle" size={13} color={C.success} />
                      <Text style={[styles.debtPreviewText, { color: C.success }]}>سيُحفظ في النقد</Text>
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, { backgroundColor: C.blue }]} activeOpacity={0.85}>
                <FeatherIcon name="check" size={18} color="#fff" />
                <Text style={[styles.saveBtnText, { color: "#fff" }]}>حفظ التعديلات</Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ─── Summary Bar ─── */
function SummaryBar({ points }: { points: POSPoint[] }) {
  const debtPoints = points.filter(isDebt);
  const cashPoints = points.filter((p) => !isDebt(p));
  const totalDebt  = debtPoints.reduce((s, p) => s + p.debt, 0);
  return (
    <View style={[styles.summaryBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryValue, { color: C.success }]}>{cashPoints.length}</Text>
        <Text style={styles.summaryLabel}>نقد</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryValue, { color: C.danger }]}>{debtPoints.length}</Text>
        <Text style={styles.summaryLabel}>مديونية</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryValue, { color: C.warning, fontSize: 13 }]}>{formatDebt(totalDebt)}</Text>
        <Text style={styles.summaryLabel}>إجمالي الديون</Text>
      </View>
    </View>
  );
}

/* ─── Main Screen ─── */
export default function POSScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [activeTab, setActiveTab]     = useState<TabKey>("all");
  const [formVisible, setFormVisible] = useState(false);
  const [points, setPoints]           = useState<POSPoint[]>([]);
  const [loading, setLoading]         = useState(true);
  const [editingPoint, setEditingPoint] = useState<POSPoint | null>(null);

  useEffect(() => {
    fetchPoints()
      .then((data) => { setPoints(data); setLoading(false); })
      .catch(() => { setLoading(false); Alert.alert("تنبيه", "تعذّر الاتصال بالخادم"); });
  }, []);

  const filtered =
    activeTab === "all"  ? points :
    activeTab === "debt" ? points.filter(isDebt) :
                           points.filter((p) => !isDebt(p));

  async function handleSave(data: Omit<POSPoint, "id" | "date">) {
    try {
      const newPoint = await apiCreate(data);
      setPoints((prev) => [newPoint, ...prev]);
      setFormVisible(false);
      setActiveTab("all");
    } catch {
      Alert.alert("خطأ", "فشل في حفظ النقطة، تحقق من الاتصال");
    }
  }

  async function handleDelete(id: string) {
    setPoints((prev) => prev.filter((p) => p.id !== id));
    try {
      await apiDelete(id);
    } catch {
      fetchPoints().then(setPoints).catch(() => {});
      Alert.alert("خطأ", "فشل في الحذف");
    }
  }

  async function handleEditSave(updated: POSPoint) {
    try {
      const saved = await apiUpdate(updated);
      setPoints((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setEditingPoint(null);
    } catch {
      Alert.alert("خطأ", "فشل في حفظ التعديلات");
    }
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
            <Text style={styles.headerTitle}>نقاط البيع</Text>
            <View style={[styles.iconWrap, { backgroundColor: C.success + "1a" }]}>
              <FeatherIcon name="shopping-bag" size={17} color={C.success} />
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setFormVisible(true)}
          style={[styles.addBtn, { backgroundColor: C.success + "1a", borderColor: C.success + "44" }]}
        >
          <FeatherIcon name="plus" size={22} color={C.success} />
        </TouchableOpacity>
      </View>

      {/* Summary */}
      {points.length > 0 && <SummaryBar points={points} />}

      {/* Tabs */}
      <View style={[styles.tabsBar, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const count =
            tab.key === "all"  ? points.length :
            tab.key === "debt" ? points.filter(isDebt).length :
                                 points.filter((p) => !isDebt(p)).length;
          const activeColor = tab.key === "debt" ? C.danger : tab.key === "cash" ? C.success : C.blue;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, active && { borderBottomColor: activeColor }]}
            >
              <Text style={[styles.tabLabel, active && { color: activeColor }]}>{tab.label}</Text>
              {count > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: activeColor + "22" }]}>
                  <Text style={[styles.tabBadgeText, { color: activeColor }]}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={C.success} size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <EmptyState tab={activeTab} />
          ) : (
            filtered.map((p) => (
              <POSCard
                key={p.id}
                point={p}
                onDelete={() => handleDelete(p.id)}
                onEdit={() => setEditingPoint(p)}
              />
            ))
          )}
        </ScrollView>
      )}

      <AddFormSheet
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSave={handleSave}
      />

      <EditFormSheet
        visible={!!editingPoint}
        point={editingPoint}
        onClose={() => setEditingPoint(null)}
        onSave={handleEditSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },

  /* Header */
  header: { flexDirection: ROW, alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 10 },
  headerCenter: { flex: 1, alignItems: "center" },
  titleRow: { flexDirection: ROW, alignItems: "center", gap: 8 },
  headerTitle: { fontFamily: "Cairo_700Bold", fontSize: 20, color: "#f1f5f9" },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  backBtn: { alignItems: "center", justifyContent: "center", gap: 3, minWidth: 52 },
  backLabel: { fontFamily: "Cairo_400Regular", fontSize: 10, color: "#475569" },
  addBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },

  /* Summary */
  summaryBar: { flexDirection: ROW, borderBottomWidth: 1, paddingVertical: 10, paddingHorizontal: 20 },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryDivider: { width: 1, backgroundColor: "#1e3050", marginVertical: 4 },
  summaryValue: { fontFamily: "Inter_700Bold", fontSize: 16 },
  summaryLabel: { fontFamily: "Cairo_400Regular", fontSize: 11, color: "#475569" },

  /* Tabs */
  tabsBar: { flexDirection: ROW, borderBottomWidth: 1 },
  tab: { flex: 1, flexDirection: ROW, alignItems: "center", justifyContent: "center", paddingVertical: 11, gap: 5, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabLabel: { fontFamily: "Cairo_700Bold", fontSize: 12, color: "#475569" },
  tabBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10 },
  tabBadgeText: { fontFamily: "Inter_700Bold", fontSize: 11 },

  /* Empty */
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: "#0f1c2e", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#1e3050", marginBottom: 4 },
  emptyText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#94a3b8" },
  emptyHint: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#475569", textAlign: "center" },

  /* Content */
  content: { padding: 14 },

  /* POS Card */
  posCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10, position: "relative", overflow: "hidden", backgroundColor: "#131f33" },
  cardTop: { flexDirection: ROW, alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  debtBadge: { flexDirection: ROW, alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  debtBadgeText: { fontFamily: "Cairo_700Bold", fontSize: 11 },
  cardId: { fontFamily: "Inter_400Regular", fontSize: 12, color: "#475569" },
  posName: { fontFamily: "Cairo_700Bold", fontSize: 17, color: "#f1f5f9", textAlign: "right", marginBottom: 10 },
  cardDetails: { gap: 7, marginBottom: 10 },
  detailRow: { flexDirection: ROW, alignItems: "flex-start", gap: 8 },
  detailValue: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#94a3b8", textAlign: "right" },
  detailWithCopy: { flex: 1, flexDirection: ROW, alignItems: "center", gap: 6, justifyContent: "flex-end" },
  copyBtn: { padding: 3, borderRadius: 5, backgroundColor: "#1e3050" },
  debtRow: { flexDirection: ROW, alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, marginBottom: 8 },
  debtLabel: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#94a3b8" },
  debtAmount: { fontFamily: "Inter_700Bold", fontSize: 16 },
  cardDate: { flexDirection: ROW, alignItems: "center", gap: 5, marginBottom: 10 },
  cardDateText: { fontFamily: "Cairo_400Regular", fontSize: 11, color: "#475569" },

  /* Action Buttons */
  actionRow: { flexDirection: ROW, gap: 7, marginTop: 4 },
  actionBtn: { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 10, borderWidth: 1, gap: 3 },
  actionLabel: { fontFamily: "Cairo_700Bold", fontSize: 10 },

  cardAccent: { position: "absolute", bottom: 0, left: 0, right: 0, height: 3, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },

  /* Modal */
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "flex-end" },
  formSheet: { backgroundColor: "#0f1c2e", borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: "#1e3050", paddingTop: 12, paddingHorizontal: 16, maxHeight: "94%" },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#1e3050", alignSelf: "center", marginBottom: 16 },
  sheetHeader: { flexDirection: ROW, alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  sheetTitle: { fontFamily: "Cairo_700Bold", fontSize: 18, color: "#f1f5f9" },
  sheetClose: { width: 34, height: 34, borderRadius: 10, backgroundColor: "#131f33", alignItems: "center", justifyContent: "center" },
  formTitleRow: { flexDirection: ROW, alignItems: "center", gap: 10 },
  formTitleIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  formFields: { gap: 14, marginBottom: 20 },

  /* Fields */
  fieldWrap: { gap: 7 },
  fieldLabelRow: { flexDirection: ROW, alignItems: "center", gap: 6 },
  fieldLabel: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#94a3b8", textAlign: "right", flex: 1 },
  optionalTag: { fontFamily: "Cairo_400Regular", fontSize: 10, color: "#475569", backgroundColor: "#131f33", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  fieldInput: { backgroundColor: "#131f33", borderWidth: 1, borderColor: "#1e3050", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: "Cairo_400Regular", fontSize: 14, color: "#f1f5f9", textAlign: "right" },
  debtPreview: { flexDirection: ROW, alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  debtPreviewText: { fontFamily: "Cairo_700Bold", fontSize: 12 },

  /* Save */
  saveBtn: { flexDirection: ROW, alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15, borderRadius: 14, marginBottom: 8, backgroundColor: "#10b981" },
  saveBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#070f1e" },
});
