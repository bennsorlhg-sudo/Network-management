import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  I18nManager,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { TaskItem, Task } from "@/components/TaskItem";
import { AddTaskModal } from "@/components/AddTaskModal";
import { AppHeader } from "@/components/AppHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

const STORAGE_KEY = "@tasks_v1";

const INITIAL_TASKS: Task[] = [
  {
    id: "1",
    title: "اجتماع مع الفريق",
    description: "مراجعة خطة الربع الثالث وتحديد الأهداف",
    priority: "high",
    completed: false,
    dueDate: "اليوم",
    category: "عمل",
  },
  {
    id: "2",
    title: "مراجعة التقرير الشهري",
    priority: "medium",
    completed: false,
    dueDate: "غدًا",
    category: "عمل",
  },
  {
    id: "3",
    title: "شراء المستلزمات",
    description: "قائمة التسوق الأسبوعية",
    priority: "low",
    completed: true,
    category: "تسوق",
  },
];

export default function HomeScreen() {
  const colors = useColors();
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");

  useFocusEffect(
    React.useCallback(() => {
      AsyncStorage.getItem(STORAGE_KEY).then((val) => {
        if (val) setTasks(JSON.parse(val));
      });
    }, [])
  );

  const saveTasks = async (updated: Task[]) => {
    setTasks(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleToggle = (id: string) => {
    saveTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleDelete = (id: string) => {
    saveTasks(tasks.filter((t) => t.id !== id));
  };

  const handleAdd = (taskData: Omit<Task, "id" | "completed">) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      completed: false,
    };
    saveTasks([newTask, ...tasks]);
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const high = tasks.filter((t) => t.priority === "high" && !t.completed).length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const FILTERS = [
    { key: "all", label: "الكل" },
    { key: "active", label: "نشطة" },
    { key: "done", label: "مكتملة" },
  ] as const;

  return (
    <ThemedView style={styles.flex}>
      <AppHeader
        title="المهام"
        subtitle={`${done} من ${total} مهمة مكتملة`}
        rightAction={{ icon: "plus", onPress: () => setShowModal(true) }}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setTimeout(() => setRefreshing(false), 800);
            }}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsRow}>
          <StatCard
            title="المهام النشطة"
            value={String(total - done)}
            icon="list"
            color={colors.primary}
            trend="up"
            trendValue={`${progress}%`}
          />
          <StatCard
            title="عالية الأولوية"
            value={String(high)}
            icon="alert-circle"
            color={colors.destructive}
          />
        </View>
        <StatCard
          title="نسبة الإنجاز"
          value={`${progress}%`}
          subtitle={`${done} مهمة مكتملة`}
          icon="check-circle"
          color={colors.success}
          trend={progress > 50 ? "up" : "neutral"}
          trendValue={`${done}/${total}`}
        />

        <View style={[styles.progressBar, { backgroundColor: colors.surface, borderRadius: 8, marginTop: 16 }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%` as any,
                backgroundColor: progress > 70 ? colors.success : progress > 40 ? colors.primary : colors.warning,
                borderRadius: 8,
              },
            ]}
          />
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterBtn,
                {
                  borderRadius: 12,
                  backgroundColor: filter === f.key ? colors.primary : colors.surface,
                  borderColor: filter === f.key ? colors.primary : colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <ThemedText
                variant="sub"
                style={{ color: filter === f.key ? colors.primaryForeground : colors.textSub }}
              >
                {f.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="check-square" size={40} color={colors.textDim} />
            <ThemedText variant="sub" style={{ marginTop: 12, textAlign: "center" }}>
              {filter === "done" ? "لا توجد مهام مكتملة بعد" : "لا توجد مهام نشطة"}
            </ThemedText>
          </View>
        ) : (
          filtered.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onPress={() => {}}
              onDelete={handleDelete}
            />
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        onPress={() => setShowModal(true)}
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: 20 }]}
      >
        <Feather name="plus" size={26} color="#fff" />
      </TouchableOpacity>

      <AddTaskModal visible={showModal} onClose={() => setShowModal(false)} onAdd={handleAdd} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 120 },
  statsRow: { flexDirection: "row-reverse", gap: 10, marginBottom: 10 },
  progressBar: { height: 8, width: "100%", overflow: "hidden" },
  progressFill: { height: 8 },
  filterRow: { flexDirection: "row-reverse", gap: 8, marginTop: 20, marginBottom: 14 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  empty: { alignItems: "center", paddingVertical: 40 },
  fab: {
    position: "absolute",
    bottom: 100,
    left: 24,
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
});
