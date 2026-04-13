import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ThemedTextProps extends TextProps {
  variant?: "title" | "heading" | "body" | "sub" | "dim" | "label";
  arabic?: boolean;
}

export function ThemedText({ variant = "body", arabic = true, style, ...props }: ThemedTextProps) {
  const colors = useColors();

  const variantStyles = {
    title: { fontSize: 28, fontFamily: "Cairo_700Bold", color: colors.text },
    heading: { fontSize: 20, fontFamily: "Cairo_700Bold", color: colors.text },
    body: { fontSize: 15, fontFamily: "Cairo_400Regular", color: colors.text },
    sub: { fontSize: 13, fontFamily: "Cairo_400Regular", color: colors.textSub },
    dim: { fontSize: 12, fontFamily: "Cairo_400Regular", color: colors.textDim },
    label: { fontSize: 14, fontFamily: "Cairo_700Bold", color: colors.text },
  };

  return (
    <Text
      style={[
        variantStyles[variant],
        { textAlign: "right", writingDirection: "rtl" },
        style,
      ]}
      {...props}
    />
  );
}
