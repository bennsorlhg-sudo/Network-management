import React, { useRef } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
  dueDate?: string;
  category?: string;
}

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onPress: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onPress, onDelete }: TaskItemProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const priorityColor = {
    high: colors.destructive,
    medium: colors.warning,
    low: colors.success,
  }[task.priority];

  const priorityLabel = {
    high: "عالي",
    medium: "متوسط",
    low: "منخفض",
  }[task.priority];

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onToggle(task.id);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={() => onPress(task)}
        activeOpacity={0.85}
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderColor: task.completed ? colors.border : priorityColor + "33",
            borderRadius: colors.radius,
            borderLeftWidth: 3,
            borderLeftColor: priorityColor,
          },
        ]}
      >
        <View style={styles.row}>
          <TouchableOpacity onPress={() => onDelete(task.id)} style={styles.deleteBtn}>
            <Feather name="trash-2" size={16} color={colors.textDim} />
          </TouchableOpacity>
          <View style={styles.content}>
            <ThemedText
              variant="label"
              style={[
                task.completed && { textDecorationLine: "line-through", color: colors.textDim },
              ]}
            >
              {task.title}
            </ThemedText>
            {task.description ? (
              <ThemedText variant="sub" style={{ marginTop: 3 }} numberOfLines={2}>
                {task.description}
              </ThemedText>
            ) : null}
            <View style={styles.meta}>
              <View style={[styles.badge, { backgroundColor: priorityColor + "22" }]}>
                <ThemedText variant="dim" style={{ color: priorityColor, fontSize: 11 }}>
                  {priorityLabel}
                </ThemedText>
              </View>
              {task.dueDate ? (
                <View style={styles.dateRow}>
                  <ThemedText variant="dim">{task.dueDate}</ThemedText>
                  <Feather name="calendar" size={11} color={colors.textDim} style={{ marginRight: 3 }} />
                </View>
              ) : null}
              {task.category ? (
                <View style={[styles.badge, { backgroundColor: colors.primary + "22" }]}>
                  <ThemedText variant="dim" style={{ color: colors.primary, fontSize: 11 }}>
                    {task.category}
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>
          <TouchableOpacity onPress={handleToggle} style={[styles.checkbox, { borderColor: task.completed ? colors.success : colors.border, backgroundColor: task.completed ? colors.success + "22" : "transparent" }]}>
            {task.completed ? (
              <Feather name="check" size={14} color={colors.success} />
            ) : null}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    padding: 14,
    gap: 12,
  },
  content: {
    flex: 1,
  },
  meta: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    flexWrap: "wrap",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dateRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
    marginTop: 2,
  },
});
