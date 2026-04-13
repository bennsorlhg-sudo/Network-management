import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { AppHeader } from "@/components/AppHeader";
import { AppButton } from "@/components/AppButton";
import { NoteCard, Note } from "@/components/NoteCard";
import { AppInput } from "@/components/AppInput";

const STORAGE_KEY = "@notes_v1";

const NOTE_COLORS = ["#3b82f6", "#10b981", "#f43f5e", "#fbbf24", "#22d3ee", "#a78bfa"];

const INITIAL_NOTES: Note[] = [
  {
    id: "1",
    title: "أفكار المشروع الجديد",
    content: "يجب التركيز على تجربة المستخدم وتحسين الأداء العام للتطبيق في الإصدار القادم",
    color: "#3b82f6",
    createdAt: "اليوم، 10:30",
    pinned: true,
  },
  {
    id: "2",
    title: "اقتباس مفضل",
    content: "النجاح ليس نهائياً، والفشل ليس مميتاً، الشجاعة على الاستمرار هي ما يهم",
    color: "#10b981",
    createdAt: "أمس",
    pinned: false,
  },
];

export default function NotesScreen() {
  const colors = useColors();
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);
  const [search, setSearch] = useState("");

  useFocusEffect(
    React.useCallback(() => {
      AsyncStorage.getItem(STORAGE_KEY).then((val) => {
        if (val) setNotes(JSON.parse(val));
      });
    }, [])
  );

  const saveNotes = async (updated: Note[]) => {
    setNotes(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const openAdd = () => {
    setEditNote(null);
    setTitle("");
    setContent("");
    setSelectedColor(NOTE_COLORS[0]);
    setShowModal(true);
  };

  const openEdit = (note: Note) => {
    setEditNote(note);
    setTitle(note.title);
    setContent(note.content);
    setSelectedColor(note.color || NOTE_COLORS[0]);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    const now = new Date();
    const timeStr = `${now.toLocaleDateString("ar-SA", { weekday: "long" })}، ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    if (editNote) {
      saveNotes(notes.map((n) => n.id === editNote.id ? { ...n, title, content, color: selectedColor } : n));
    } else {
      const newNote: Note = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        title,
        content,
        color: selectedColor,
        createdAt: timeStr,
        pinned: false,
      };
      saveNotes([newNote, ...notes]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    saveNotes(notes.filter((n) => n.id !== id));
  };

  const handleTogglePin = (id: string) => {
    saveNotes(notes.map((n) => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  const pinned = notes.filter((n) => n.pinned);
  const others = notes.filter((n) => !n.pinned).filter((n) =>
    search ? n.title.includes(search) || n.content.includes(search) : true
  );

  return (
    <ThemedView style={styles.flex}>
      <AppHeader
        title="الملاحظات"
        subtitle={`${notes.length} ملاحظة`}
        rightAction={{ icon: "plus", onPress: openAdd }}
      />

      <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppInput
          icon="search"
          placeholder="ابحث في ملاحظاتك..."
          value={search}
          onChangeText={setSearch}
          style={{ marginBottom: 16 }}
        />

        {pinned.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Feather name="bookmark" size={14} color={colors.warning} />
              <ThemedText variant="label" style={{ color: colors.warning, marginRight: 6 }}>
                مثبتة
              </ThemedText>
            </View>
            {pinned.map((note) => (
              <NoteCard key={note.id} note={note} onPress={openEdit} onDelete={handleDelete} onTogglePin={handleTogglePin} />
            ))}
          </>
        )}

        {others.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <ThemedText variant="label">الأخرى</ThemedText>
            </View>
            {others.map((note) => (
              <NoteCard key={note.id} note={note} onPress={openEdit} onDelete={handleDelete} onTogglePin={handleTogglePin} />
            ))}
          </>
        )}

        {notes.length === 0 && (
          <View style={styles.empty}>
            <Feather name="file-text" size={44} color={colors.textDim} />
            <ThemedText variant="sub" style={{ marginTop: 12 }}>
              لا توجد ملاحظات بعد
            </ThemedText>
            <TouchableOpacity
              onPress={openAdd}
              style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: 14 }]}
            >
              <ThemedText variant="label" style={{ color: colors.primaryForeground }}>
                أضف ملاحظة
              </ThemedText>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        onPress={openAdd}
        style={[styles.fab, { backgroundColor: colors.cyan, borderRadius: 20 }]}
      >
        <Feather name="plus" size={26} color={colors.background} />
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowModal(false)}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Feather name="x" size={22} color={colors.textSub} />
              </TouchableOpacity>
              <ThemedText variant="heading">{editNote ? "تعديل الملاحظة" : "ملاحظة جديدة"}</ThemedText>
              <View style={{ width: 22 }} />
            </View>

            <ScrollView contentContainerStyle={styles.modalForm} keyboardShouldPersistTaps="handled">
              <AppInput
                label="العنوان"
                icon="type"
                placeholder="عنوان الملاحظة..."
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={[
                  styles.contentInput,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                    fontFamily: "Cairo_400Regular",
                    borderRadius: 14,
                    fontSize: 15,
                    textAlign: "right",
                  },
                ]}
                placeholder="اكتب ملاحظتك هنا..."
                placeholderTextColor={colors.textDim}
                value={content}
                onChangeText={setContent}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />

              <ThemedText variant="label" style={{ marginBottom: 12, marginTop: 4 }}>
                لون الملاحظة
              </ThemedText>
              <View style={styles.colorRow}>
                {NOTE_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setSelectedColor(c)}
                    style={[
                      styles.colorDot,
                      { backgroundColor: c },
                      selectedColor === c && { borderWidth: 3, borderColor: colors.text },
                    ]}
                  />
                ))}
              </View>

              <AppButton
                label={editNote ? "حفظ التعديلات" : "حفظ الملاحظة"}
                onPress={handleSave}
                style={{ marginTop: 24 }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 120 },
  sectionHeader: { flexDirection: "row-reverse", alignItems: "center", marginBottom: 10, marginTop: 4 },
  empty: { alignItems: "center", paddingVertical: 60 },
  addBtn: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24 },
  fab: {
    position: "absolute",
    bottom: 100,
    left: 24,
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#22d3ee",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  modalContainer: { flex: 1, paddingTop: 12 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalForm: { padding: 20, gap: 8 },
  contentInput: { borderWidth: 1, padding: 14, minHeight: 160, marginBottom: 4 },
  colorRow: { flexDirection: "row-reverse", gap: 12 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
});
