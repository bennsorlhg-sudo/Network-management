import React, { useState } from "react";
import { View, TextInput, TextInputProps, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";

interface AppInputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof Feather.glyphMap;
  error?: string;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightIconPress?: () => void;
}

export function AppInput({ label, icon, error, rightIcon, onRightIconPress, style, ...props }: AppInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <ThemedText variant="label" style={{ marginBottom: 8, textAlign: "right" }}>
          {label}
        </ThemedText>
      ) : null}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: focused ? colors.primary : error ? colors.destructive : colors.border,
            borderRadius: 14,
          },
        ]}
      >
        {rightIcon ? (
          <TouchableOpacity onPress={onRightIconPress} style={styles.iconWrap}>
            <Feather name={rightIcon} size={18} color={colors.textSub} />
          </TouchableOpacity>
        ) : null}
        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
              fontFamily: "Cairo_400Regular",
              fontSize: 15,
              textAlign: "right",
              flex: 1,
            },
            style,
          ]}
          placeholderTextColor={colors.textDim}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {icon ? (
          <View style={styles.iconWrap}>
            <Feather name={icon} size={18} color={focused ? colors.primary : colors.textSub} />
          </View>
        ) : null}
      </View>
      {error ? (
        <ThemedText variant="dim" style={{ color: colors.destructive, marginTop: 4, textAlign: "right" }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 4,
    minHeight: 52,
  },
  iconWrap: {
    paddingHorizontal: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    paddingVertical: 10,
  },
});
