import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";

export interface Note {
  id: string;
  title: string;
  content: string;
  color?: string;
  createdAt: string;
  pinned?: boolean;
}

interface NoteCardProps {
  note: Note;
  onPress: (note: Note) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export function NoteCard({ note, onPress, onDelete, onTogglePin }: NoteCardProps) {
  const colors = useColors();
  const accent = note.color || colors.primary;

  return (
    <TouchableOpacity
      onPress={() => onPress(note)}
      activeOpacity={0.85}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: accent + "44",
          borderRadius: colors.radius,
          borderTopWidth: 3,
          borderTopColor: accent,
        },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onDelete(note.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="trash-2" size={15} color={colors.textDim} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onTogglePin(note.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather
            name={note.pinned ? "bookmark" : "bookmark"}
            size={15}
            color={note.pinned ? colors.warning : colors.textDim}
          />
        </TouchableOpacity>
      </View>
      <ThemedText variant="label" numberOfLines={2} style={{ marginTop: 6, marginBottom: 6 }}>
        {note.title}
      </ThemedText>
      <ThemedText variant="sub" numberOfLines={4}>
        {note.content}
      </ThemedText>
      <ThemedText variant="dim" style={{ marginTop: 10 }}>
        {note.createdAt}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
