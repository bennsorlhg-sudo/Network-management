import React from "react";
import { TouchableOpacity, StyleSheet, ActivityIndicator, ViewStyle } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function AppButton({ label, onPress, variant = "primary", loading, disabled, style, fullWidth = true }: AppButtonProps) {
  const colors = useColors();

  const bg = {
    primary: colors.primary,
    secondary: colors.surface,
    danger: colors.destructive,
    ghost: "transparent",
  }[variant];

  const textColor = {
    primary: colors.primaryForeground,
    secondary: colors.text,
    danger: colors.destructiveForeground,
    ghost: colors.primary,
  }[variant];

  const borderColor = variant === "secondary" ? colors.border : "transparent";

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.btn,
        {
          backgroundColor: bg,
          borderRadius: colors.radius,
          borderColor,
          borderWidth: variant === "secondary" ? 1 : 0,
          opacity: disabled ? 0.5 : 1,
          alignSelf: fullWidth ? "stretch" : "auto",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <ThemedText variant="label" style={{ color: textColor, textAlign: "center" }}>
          {label}
        </ThemedText>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
});
