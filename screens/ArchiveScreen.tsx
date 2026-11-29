import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Note, RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { sortAndFilterNotes } from "../util/noteUtils";
import { Header } from "./components/Header";
import { SearchSection } from "./components/SearchSection";
import { NoteList } from "./components/NoteList";
import { EmptyNotes } from "./components/EmptyNotes";
import { NoteActionSheet } from "./components/NoteActionSheet";
import { Border, FontFamily, FontSize } from "./styles/GlobalStyles";

type ArchiveScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Archive">;
};

export default function ArchiveScreen({ navigation }: ArchiveScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    notes,
    settings,
    viewMode,
    batchToggleNoteField,
    deleteNotesByIds,
  } = useNotes();

  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [actionNote, setActionNote] = useState<Note | null>(null);

  const archivedNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
        onlyArchived: true,
        includeLocked: true,
        searchQuery,
      }),
    [notes, settings.sortBy, searchQuery]
  );

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUnarchiveSelected = () => {
    batchToggleNoteField(selectedIds, "isArchived", false);
    setSelectedIds([]);
    setIsSelectMode(false);
  };

  const handleDeleteSelected = () => {
    Alert.alert(
      "Delete Archived Notes",
      `Permanently delete ${selectedIds.length} ${
        selectedIds.length === 1 ? "note" : "notes"
      }?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteNotesByIds(selectedIds);
            setSelectedIds([]);
            setIsSelectMode(false);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Header
        title={isSelectMode ? `${selectedIds.length} Selected` : "Archived"}
        onBackPress={() => {
          if (isSelectMode) {
            setIsSelectMode(false);
            setSelectedIds([]);
          } else {
            navigation.goBack();
          }
        }}
        onSearchPress={
          !isSelectMode
            ? () => {
                setSearchVisible((prev) => {
                  if (prev) setSearchQuery("");
                  return !prev;
                });
              }
            : undefined
        }
        rightAction={
          archivedNotes.length > 0 ? (
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => {
                if (isSelectMode) {
                  if (selectedIds.length === archivedNotes.length) {
                    setSelectedIds([]);
                  } else {
                    setSelectedIds(archivedNotes.map((n) => n.id));
                  }
                } else {
                  setIsSelectMode(true);
                }
              }}
            >
              <Text style={[styles.headerActionText, { color: theme.accent }]}>
                {isSelectMode
                  ? selectedIds.length === archivedNotes.length
                    ? "Clear"
                    : "All"
                  : "Select"}
              </Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <SearchSection
        visible={searchVisible && !isSelectMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClose={() => {
          setSearchQuery("");
          setSearchVisible(false);
        }}
        placeholder="Search archived notes..."
      />

      <View style={styles.listWrap}>
        <NoteList
          notes={archivedNotes}
          viewMode={viewMode}
          isSelectMode={isSelectMode}
          selectedNoteIds={selectedIds}
          onNotePress={(note) => {
            if (isSelectMode) {
              toggleSelect(note.id);
            } else {
              navigation.navigate("ViewNote", { noteId: note.id });
            }
          }}
          onNoteLongPress={(note) => {
            setIsSelectMode(true);
            setSelectedIds([note.id]);
          }}
          onMorePress={(note) => setActionNote(note)}
          bottomPadding={isSelectMode ? 110 : 40}
          ListEmptyComponent={
            <EmptyNotes
              icon="inventory-2"
              title="Archive is Empty"
              subtitle="Archived notes stay tucked away here until you unarchive or delete them."
            />
          }
        />
      </View>

      {isSelectMode && (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: theme.surfaceElevated,
              borderTopColor: theme.border,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.bottomBtn,
              { backgroundColor: theme.accentSoft },
              selectedIds.length === 0 && styles.disabledBtn,
            ]}
            disabled={selectedIds.length === 0}
            onPress={handleUnarchiveSelected}
          >
            <MaterialIcons name="unarchive" size={20} color={theme.accent} />
            <Text style={[styles.bottomBtnText, { color: theme.accent }]}>
              Unarchive
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.bottomBtn,
              { backgroundColor: theme.dangerSoft },
              selectedIds.length === 0 && styles.disabledBtn,
            ]}
            disabled={selectedIds.length === 0}
            onPress={handleDeleteSelected}
          >
            <MaterialIcons
              name="delete-outline"
              size={20}
              color={theme.danger}
            />
            <Text style={[styles.bottomBtnText, { color: theme.danger }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <NoteActionSheet
        note={actionNote}
        onClose={() => setActionNote(null)}
      />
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
  headerActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  headerActionText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 14,
  },
  bottomBar: {
    flexDirection: "row",
    gap: 12,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  bottomBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
  },
  bottomBtnText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size,
  },
  disabledBtn: {
    opacity: 0.4,
  },
});
