import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: keyof typeof Feather.glyphMap;
  color?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export function StatCard({ title, value, subtitle, icon, color, trend, trendValue }: StatCardProps) {
  const colors = useColors();
  const accentColor = color || colors.primary;

  const trendColor =
    trend === "up" ? colors.success : trend === "down" ? colors.destructive : colors.textSub;
  const trendIcon =
    trend === "up" ? "trending-up" : trend === "down" ? "trending-down" : "minus";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={styles.top}>
        <View style={[styles.iconCircle, { backgroundColor: accentColor + "22" }]}>
          <Feather name={icon} size={20} color={accentColor} />
        </View>
        <ThemedText variant="sub">{title}</ThemedText>
      </View>
      <ThemedText variant="title" style={{ fontFamily: "Inter_700Bold", textAlign: "right", marginTop: 8 }}>
        {value}
      </ThemedText>
      {(subtitle || trendValue) ? (
        <View style={styles.bottom}>
          {trendValue ? (
            <View style={styles.trend}>
              <ThemedText variant="dim" style={{ color: trendColor, fontFamily: "Inter_400Regular" }}>
                {trendValue}
              </ThemedText>
              <Feather name={trendIcon} size={13} color={trendColor} style={{ marginRight: 3 }} />
            </View>
          ) : null}
          {subtitle ? <ThemedText variant="dim">{subtitle}</ThemedText> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    flex: 1,
  },
  top: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  bottom: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  trend: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
});
