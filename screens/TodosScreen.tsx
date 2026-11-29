import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RootStackParamList, TodoItem } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { extractNoteTodos } from "../util/noteUtils";
import { Header } from "./components/Header";
import { Menu } from "./components/Menu";
import { SearchSection } from "./components/SearchSection";
import { TabBar, PrimaryTab } from "./components/TabBar";
import { EmptyNotes } from "./components/EmptyNotes";
import { Border, FontFamily, FontSize } from "./styles/GlobalStyles";

type TodosScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Todos">;
};

export default function TodosScreen({ navigation }: TodosScreenProps) {
  const { theme } = useTheme();
  const {
    notes,
    todos,
    settings,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    clearCompletedTodos,
    toggleNoteChecklistLine,
    updateSettings,
  } = useNotes();

  const [menuVisible, setMenuVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [newTaskText, setNewTaskText] = useState("");
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [editText, setEditText] = useState("");

  const query = searchQuery.trim().toLowerCase();

  const visibleTodos = useMemo(() => {
    return todos.filter((item) => {
      if (settings.hideCompletedTodos && item.completed) return false;
      if (query && !item.text.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [todos, settings.hideCompletedTodos, query]);

  const noteTodos = useMemo(() => {
    return extractNoteTodos(notes).filter((item) => {
      if (settings.hideCompletedTodos && item.completed) return false;
      if (
        query &&
        !item.text.toLowerCase().includes(query) &&
        !item.noteTitle.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [notes, settings.hideCompletedTodos, query]);

  const completedCount = useMemo(
    () => todos.filter((t) => t.completed).length,
    [todos]
  );

  const handleAdd = () => {
    if (!newTaskText.trim()) return;
    addTodo(newTaskText);
    setNewTaskText("");
  };

  const handleSelectTab = (tab: PrimaryTab) => {
    if (tab !== "Todos") {
      navigation.navigate(tab);
    }
  };

  const handleSaveEdit = () => {
    if (editingTodo && editText.trim()) {
      updateTodo(editingTodo.id, editText);
    }
    setEditingTodo(null);
    setEditText("");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Header
        title="To-Dos"
        onMenuPress={() => setMenuVisible(true)}
        onSearchPress={() => {
          setSearchVisible((prev) => {
            if (prev) setSearchQuery("");
            return !prev;
          });
        }}
        rightAction={
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() =>
              updateSettings({
                hideCompletedTodos: !settings.hideCompletedTodos,
              })
            }
            accessibilityLabel={
              settings.hideCompletedTodos
                ? "Show completed tasks"
                : "Hide completed tasks"
            }
          >
            <MaterialIcons
              name={
                settings.hideCompletedTodos
                  ? "visibility-off"
                  : "visibility"
              }
              size={22}
              color={
                settings.hideCompletedTodos ? theme.accent : theme.textHeading
              }
            />
          </TouchableOpacity>
        }
      />

      <SearchSection
        visible={searchVisible}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClose={() => {
          setSearchQuery("");
          setSearchVisible(false);
        }}
        placeholder="Search to-dos..."
      />

      {/* Quick Add Input */}
      <View style={styles.addRow}>
        <View
          style={[
            styles.addInputBox,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <TextInput
            style={[styles.addInput, { color: theme.textHeading }]}
            placeholder="Add a new task..."
            placeholderTextColor={theme.textSecondary}
            value={newTaskText}
            onChangeText={setNewTaskText}
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />
        </View>
        <TouchableOpacity
          style={[
            styles.addBtn,
            { backgroundColor: theme.accent },
            !newTaskText.trim() && styles.addBtnDisabled,
          ]}
          disabled={!newTaskText.trim()}
          onPress={handleAdd}
          accessibilityLabel="Add task"
        >
          <MaterialIcons name="add" size={24} color={theme.onAccent} />
        </TouchableOpacity>
      </View>

      {/* Toolbar chips */}
      <View style={styles.metaBar}>
        <TouchableOpacity
          style={[
            styles.chip,
            {
              backgroundColor: settings.hideCompletedTodos
                ? theme.accentSoft
                : theme.surface,
              borderColor: settings.hideCompletedTodos
                ? theme.accent
                : theme.border,
            },
          ]}
          onPress={() =>
            updateSettings({
              hideCompletedTodos: !settings.hideCompletedTodos,
            })
          }
        >
          <MaterialIcons
            name={
              settings.hideCompletedTodos ? "visibility-off" : "done-all"
            }
            size={14}
            color={
              settings.hideCompletedTodos ? theme.accent : theme.textSecondary
            }
          />
          <Text
            style={[
              styles.chipText,
              {
                color: settings.hideCompletedTodos
                  ? theme.accent
                  : theme.textSecondary,
              },
            ]}
          >
            {settings.hideCompletedTodos ? "Completed hidden" : "Hide completed"}
          </Text>
        </TouchableOpacity>

        {completedCount > 0 && (
          <TouchableOpacity
            style={[
              styles.chip,
              {
                backgroundColor: theme.dangerSoft,
                borderColor: "transparent",
              },
            ]}
            onPress={() =>
              Alert.alert(
                "Clear Completed",
                `Remove ${completedCount} completed ${
                  completedCount === 1 ? "task" : "tasks"
                }?`,
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Clear",
                    style: "destructive",
                    onPress: clearCompletedTodos,
                  },
                ]
              )
            }
          >
            <Text style={[styles.chipText, { color: theme.danger }]}>
              Clear completed ({completedCount})
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          visibleTodos.length === 0 && noteTodos.length === 0 && styles.emptyGrow,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {visibleTodos.length === 0 && noteTodos.length === 0 ? (
          <EmptyNotes
            icon="check-circle-outline"
            title={
              query
                ? "No Matching Tasks"
                : settings.hideCompletedTodos && todos.length > 0
                ? "All Done!"
                : "No To-Dos Yet"
            }
            subtitle={
              query
                ? `Nothing found for "${searchQuery.trim()}".`
                : settings.hideCompletedTodos && todos.length > 0
                ? "All your tasks are completed. Toggle visibility to see them."
                : "Add quick tasks above or insert checkboxes inside any note."
            }
          />
        ) : (
          <>
            {visibleTodos.length > 0 && (
              <View style={styles.section}>
                <Text
                  style={[styles.sectionTitle, { color: theme.textSecondary }]}
                >
                  TASKS ({visibleTodos.length})
                </Text>
                {visibleTodos.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.todoCard,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => toggleTodo(item.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <MaterialIcons
                        name={
                          item.completed
                            ? "check-box"
                            : "check-box-outline-blank"
                        }
                        size={23}
                        color={
                          item.completed ? theme.accent : theme.textSecondary
                        }
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.todoTextWrap}
                      onPress={() => {
                        setEditingTodo(item);
                        setEditText(item.text);
                      }}
                    >
                      <Text
                        style={[
                          styles.todoText,
                          {
                            color: item.completed
                              ? theme.textSecondary
                              : theme.textHeading,
                            textDecorationLine: item.completed
                              ? "line-through"
                              : "none",
                          },
                        ]}
                      >
                        {item.text}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setEditingTodo(item);
                        setEditText(item.text);
                      }}
                      style={styles.rowAction}
                      accessibilityLabel="Edit task"
                    >
                      <MaterialIcons
                        name="edit"
                        size={18}
                        color={theme.textSecondary}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => deleteTodo(item.id)}
                      style={styles.rowAction}
                      accessibilityLabel="Delete task"
                    >
                      <MaterialIcons
                        name="delete-outline"
                        size={19}
                        color={theme.danger}
                      />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {noteTodos.length > 0 && (
              <View style={styles.section}>
                <Text
                  style={[styles.sectionTitle, { color: theme.textSecondary }]}
                >
                  FROM NOTES ({noteTodos.length})
                </Text>
                {noteTodos.map((item) => (
                  <View
                    key={`${item.noteId}-${item.lineIndex}`}
                    style={[
                      styles.todoCard,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() =>
                        toggleNoteChecklistLine(item.noteId, item.lineIndex)
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <MaterialIcons
                        name={
                          item.completed
                            ? "check-box"
                            : "check-box-outline-blank"
                        }
                        size={23}
                        color={
                          item.completed ? theme.accent : theme.textSecondary
                        }
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.todoTextWrap}
                      onPress={() =>
                        navigation.navigate("ViewNote", { noteId: item.noteId })
                      }
                    >
                      <Text
                        style={[
                          styles.todoText,
                          {
                            color: item.completed
                              ? theme.textSecondary
                              : theme.textHeading,
                            textDecorationLine: item.completed
                              ? "line-through"
                              : "none",
                          },
                        ]}
                      >
                        {item.text}
                      </Text>
                      <Text
                        style={[
                          styles.noteSource,
                          { color: theme.textSecondary },
                        ]}
                        numberOfLines={1}
                      >
                        in {item.noteTitle}
                      </Text>
                    </TouchableOpacity>

                    <MaterialIcons
                      name="chevron-right"
                      size={20}
                      color={theme.textSecondary}
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <TabBar activeTab="Todos" onSelectTab={handleSelectTab} />

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        showEdit={false}
        showViewToggle={false}
        onCalendarView={() => navigation.navigate("Calendar")}
        onArchived={() => navigation.navigate("Archive")}
        onSettings={() => navigation.navigate("Settings")}
      />

      {/* Edit Task Modal */}
      <Modal
        visible={Boolean(editingTodo)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingTodo(null)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setEditingTodo(null)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: theme.textHeading }]}>
              Edit Task
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.textHeading,
                },
              ]}
              value={editText}
              onChangeText={setEditText}
              autoFocus
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.system }]}
                onPress={() => setEditingTodo(null)}
              >
                <Text
                  style={[styles.modalBtnText, { color: theme.textHeading }]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.accent }]}
                onPress={handleSaveEdit}
              >
                <Text style={[styles.modalBtnText, { color: theme.onAccent }]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  addInputBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Border.br_xs,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: "center",
  },
  addInput: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: Border.br_xs,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnDisabled: {
    opacity: 0.45,
  },
  metaBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  emptyGrow: {
    flexGrow: 1,
  },
  section: {
    marginBottom: 18,
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 2,
  },
  todoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
    borderWidth: 1,
  },
  todoTextWrap: {
    flex: 1,
  },
  todoText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    lineHeight: 21,
  },
  noteSource: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    marginTop: 2,
  },
  rowAction: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 26,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  modalTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size,
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: Border.br_3xs,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
    alignItems: "center",
  },
  modalBtnText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size,
  },
});
