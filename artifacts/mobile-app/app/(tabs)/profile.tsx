import React, { useState } from "react";
import { View, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColors } from "@/hooks/useColors";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { AppHeader } from "@/components/AppHeader";

interface SettingRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  color?: string;
  danger?: boolean;
}

function SettingRow({ icon, label, sub, onPress, rightElement, color, danger }: SettingRowProps) {
  const colors = useColors();
  const iconColor = danger ? colors.destructive : color || colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.75 : 1}
      style={[styles.row, { borderBottomColor: colors.border }]}
    >
      <View style={styles.rowLeft}>
        {!rightElement ? (
          <Feather name="chevron-left" size={18} color={colors.textDim} />
        ) : (
          rightElement
        )}
      </View>
      <View style={styles.rowCenter}>
        <ThemedText variant="body" style={danger ? { color: colors.destructive } : {}}>
          {label}
        </ThemedText>
        {sub ? <ThemedText variant="dim">{sub}</ThemedText> : null}
      </View>
      <View style={[styles.rowIcon, { backgroundColor: iconColor + "22", borderRadius: 10 }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <ThemedText variant="dim" style={{ paddingHorizontal: 16, paddingVertical: 12, textAlign: "right" }}>
      {title}
    </ThemedText>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(false);

  const handleClearData = () => {
    Alert.alert(
      "حذف البيانات",
      "هل أنت متأكد من حذف جميع البيانات؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.multiRemove(["@tasks_v1", "@notes_v1"]);
            Alert.alert("تم", "تم حذف جميع البيانات بنجاح");
          },
        },
      ],
      { userInterfaceStyle: "dark" }
    );
  };

  return (
    <ThemedView style={styles.flex}>
      <AppHeader title="الملف الشخصي" subtitle="الإعدادات والتفضيلات" />
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + "33" }]}>
            <Feather name="user" size={38} color={colors.primary} />
          </View>
          <View style={styles.profileInfo}>
            <ThemedText variant="heading">مستخدم التطبيق</ThemedText>
            <ThemedText variant="sub">إدارة مهامك بكفاءة</ThemedText>
          </View>
        </View>

        <View style={[styles.statsRow, { gap: 10 }]}>
          {[
            { label: "المهام", value: "12", icon: "list" as const, color: colors.primary },
            { label: "الملاحظات", value: "8", icon: "file-text" as const, color: colors.cyan },
            { label: "المكتملة", value: "5", icon: "check-circle" as const, color: colors.success },
          ].map((s) => (
            <View
              key={s.label}
              style={[
                styles.statBox,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 14, borderWidth: 1 },
              ]}
            >
              <Feather name={s.icon} size={20} color={s.color} />
              <ThemedText variant="heading" style={{ fontFamily: "Inter_700Bold", color: s.color, marginTop: 6 }}>
                {s.value}
              </ThemedText>
              <ThemedText variant="dim">{s.label}</ThemedText>
            </View>
          ))}
        </View>

        <SectionHeader title="الإشعارات" />
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <SettingRow
            icon="bell"
            label="الإشعارات"
            sub="استقبال تذكيرات المهام"
            rightElement={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: colors.primary + "88" }}
                thumbColor={notifications ? colors.primary : colors.textDim}
              />
            }
          />
          <SettingRow
            icon="volume-2"
            label="الأصوات"
            sub="أصوات التنبيهات"
            color={colors.cyan}
            rightElement={
              <Switch
                value={sounds}
                onValueChange={setSounds}
                trackColor={{ false: colors.border, true: colors.cyan + "88" }}
                thumbColor={sounds ? colors.cyan : colors.textDim}
              />
            }
          />
        </View>

        <SectionHeader title="التطبيق" />
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <SettingRow icon="shield" label="الخصوصية" sub="سياسة الخصوصية والبيانات" color={colors.success} onPress={() => {}} />
          <SettingRow icon="help-circle" label="المساعدة والدعم" color={colors.warning} onPress={() => {}} />
          <SettingRow icon="info" label="حول التطبيق" sub="الإصدار 1.0.0" color={colors.cyan} onPress={() => {}} />
        </View>

        <SectionHeader title="البيانات" />
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <SettingRow icon="download" label="تصدير البيانات" sub="تحميل نسخة احتياطية" onPress={() => {}} />
          <SettingRow icon="trash-2" label="حذف جميع البيانات" danger onPress={handleClearData} />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 120 },
  profileCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    margin: 16,
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: { flex: 1, alignItems: "flex-end" },
  statsRow: { flexDirection: "row-reverse", paddingHorizontal: 16, marginBottom: 8 },
  statBox: { flex: 1, alignItems: "center", paddingVertical: 16 },
  section: { marginHorizontal: 16, borderWidth: 1, overflow: "hidden" },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  rowIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  rowCenter: { flex: 1, alignItems: "flex-end" },
  rowLeft: { alignItems: "center", justifyContent: "center" },
});
