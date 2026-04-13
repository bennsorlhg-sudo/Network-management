import React from "react";
import { View, ViewProps } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ThemedViewProps extends ViewProps {
  surface?: boolean;
  card?: boolean;
}

export function ThemedView({ surface, card, style, ...props }: ThemedViewProps) {
  const colors = useColors();
  const bg = card ? colors.card : surface ? colors.surface : colors.background;
  return <View style={[{ backgroundColor: bg }, style]} {...props} />;
}
