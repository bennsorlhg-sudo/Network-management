import React, { useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ThemedText } from "./ThemedText";
import { AppInput } from "./AppInput";
import { AppButton } from "./AppButton";
import { Task } from "./TaskItem";

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (task: Omit<Task, "id" | "completed">) => void;
}

const CATEGORIES = ["عمل", "شخصي", "تسوق", "صحة", "تعليم", "أخرى"];
const PRIORITIES: Task["priority"][] = ["high", "medium", "low"];
const PRIORITY_LABELS = { high: "عالي", medium: "متوسط", low: "منخفض" };

export function AddTaskModal({ visible, onClose, onAdd }: AddTaskModalProps) {
  const colors = useColors();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [errors, setErrors] = useState<{ title?: string }>({});

  const priorityColor = {
    high: colors.destructive,
    medium: colors.warning,
    low: colors.success,
  };

  const handleAdd = () => {
    if (!title.trim()) {
      setErrors({ title: "العنوان مطلوب" });
      return;
    }
    onAdd({ title: title.trim(), description: description.trim(), priority, category });
    setTitle("");
    setDescription("");
    setPriority("medium");
    setCategory(CATEGORIES[0]);
    setErrors({});
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={22} color={colors.textSub} />
            </TouchableOpacity>
            <ThemedText variant="heading">مهمة جديدة</ThemedText>
            <View style={{ width: 22 }} />
          </View>
          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <AppInput
              label="العنوان"
              icon="edit-3"
              placeholder="اكتب عنوان المهمة..."
              value={title}
              onChangeText={setTitle}
              error={errors.title}
            />
            <AppInput
              label="الوصف (اختياري)"
              icon="align-right"
              placeholder="تفاصيل إضافية..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={{ textAlignVertical: "top", minHeight: 80 }}
            />

            <ThemedText variant="label" style={{ marginBottom: 10, marginTop: 6 }}>
              الأولوية
            </ThemedText>
            <View style={styles.row}>
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.priorityBtn,
                    {
                      borderRadius: 12,
                      backgroundColor: priority === p ? priorityColor[p] + "33" : colors.surface,
                      borderColor: priority === p ? priorityColor[p] : colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <ThemedText variant="sub" style={{ color: priority === p ? priorityColor[p] : colors.textSub }}>
                    {PRIORITY_LABELS[p]}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <ThemedText variant="label" style={{ marginBottom: 10, marginTop: 16 }}>
              التصنيف
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.catBtn,
                    {
                      borderRadius: 12,
                      backgroundColor: category === cat ? colors.primary + "33" : colors.surface,
                      borderColor: category === cat ? colors.primary : colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <ThemedText variant="sub" style={{ color: category === cat ? colors.primary : colors.textSub }}>
                    {cat}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <AppButton label="إضافة المهمة" onPress={handleAdd} style={{ marginTop: 24 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  form: {
    padding: 20,
    gap: 8,
  },
  row: {
    flexDirection: "row-reverse",
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  categories: {
    flexDirection: "row-reverse",
    gap: 8,
    paddingRight: 4,
  },
  catBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
