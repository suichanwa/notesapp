import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { sortAndFilterNotes } from "../util/noteUtils";
import { SelectHeader } from "./components/select/SelectHeader";
import { SelectActionBar } from "./components/select/SelectActionBar";
import { NoteList } from "./components/NoteList";
import { EmptyNotes } from "./components/EmptyNotes";
import { Border, FontFamily, FontSize } from "./styles/GlobalStyles";

type SelectItemsProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "SelectItems">;
  route: RouteProp<RootStackParamList, "SelectItems">;
};

export default function SelectItems({ navigation, route }: SelectItemsProps) {
  const { theme } = useTheme();
  const {
    notes,
    settings,
    viewMode,
    batchToggleNoteField,
    deleteNotesByIds,
  } = useNotes();

  const initialId = route.params?.initialNoteId;
  const [selectedIds, setSelectedIds] = useState<number[]>(
    initialId !== undefined ? [initialId] : []
  );
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const visibleNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
      }),
    [notes, settings.sortBy]
  );

  const selectedNotes = useMemo(
    () => visibleNotes.filter((n) => selectedIds.includes(n.id)),
    [visibleNotes, selectedIds]
  );

  const allPinned =
    selectedNotes.length > 0 && selectedNotes.every((n) => n.isPinned);
  const allLocked =
    selectedNotes.length > 0 && selectedNotes.every((n) => n.isLocked);
  const allSaved =
    selectedNotes.length > 0 && selectedNotes.every((n) => n.isSaved);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === visibleNotes.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleNotes.map((n) => n.id));
    }
  };

  const handleConfirmDelete = () => {
    deleteNotesByIds(selectedIds);
    setSelectedIds([]);
    setDeleteModalVisible(false);
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <SelectHeader
        selectedCount={selectedIds.length}
        totalCount={visibleNotes.length}
        onCancel={() => navigation.goBack()}
        onToggleSelectAll={handleToggleSelectAll}
      />

      <View style={styles.listWrap}>
        <NoteList
          notes={visibleNotes}
          viewMode={viewMode}
          isSelectMode
          selectedNoteIds={selectedIds}
          onNotePress={(note) => toggleSelect(note.id)}
          bottomPadding={36}
          ListEmptyComponent={
            <EmptyNotes
              title="No Notes to Select"
              subtitle="Create some notes first to organize them in bulk."
            />
          }
        />
      </View>

      <SelectActionBar
        disabled={selectedIds.length === 0}
        allPinned={allPinned}
        allLocked={allLocked}
        allSaved={allSaved}
        onPin={() => batchToggleNoteField(selectedIds, "isPinned")}
        onLock={() => {
          batchToggleNoteField(selectedIds, "isLocked");
          setSelectedIds([]);
        }}
        onSave={() => batchToggleNoteField(selectedIds, "isSaved")}
        onArchive={() => {
          batchToggleNoteField(selectedIds, "isArchived", true);
          setSelectedIds([]);
        }}
        onDelete={() => setDeleteModalVisible(true)}
      />

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setDeleteModalVisible(false)}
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
            <View
              style={[
                styles.modalIconCircle,
                { backgroundColor: theme.dangerSoft },
              ]}
            >
              <MaterialIcons
                name="delete-outline"
                size={28}
                color={theme.danger}
              />
            </View>
            <Text style={[styles.modalTitle, { color: theme.textHeading }]}>
              Delete {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "Note" : "Notes"}?
            </Text>
            <Text
              style={[styles.modalMessage, { color: theme.textSecondary }]}
            >
              This permanently removes the selected{" "}
              {selectedIds.length === 1 ? "note" : "notes"}. You cannot undo
              this action.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.system }]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text
                  style={[styles.modalBtnText, { color: theme.textHeading }]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.danger }]}
                onPress={handleConfirmDelete}
              >
                <Text style={[styles.modalBtnText, { color: "#FFFFFF" }]}>
                  Delete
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
  listWrap: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  modalIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
    marginBottom: 8,
    textAlign: "center",
  },
  modalMessage: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size - 1,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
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
