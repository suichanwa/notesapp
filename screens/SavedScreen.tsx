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
import { Menu } from "./components/Menu";
import { SearchSection } from "./components/SearchSection";
import { NoteList } from "./components/NoteList";
import { EmptyNotes } from "./components/EmptyNotes";
import { TabBar, PrimaryTab } from "./components/TabBar";
import { NoteActionSheet } from "./components/NoteActionSheet";
import { Border, FontFamily, FontSize } from "./styles/GlobalStyles";

type SavedScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Saved">;
};

export default function SavedScreen({ navigation }: SavedScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    notes,
    settings,
    viewMode,
    toggleViewMode,
    toggleNoteField,
    batchToggleNoteField,
    deleteNotesByIds,
  } = useNotes();

  const [menuVisible, setMenuVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [actionNote, setActionNote] = useState<Note | null>(null);

  const savedNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
        onlySaved: true,
        searchQuery,
      }),
    [notes, settings.sortBy, searchQuery]
  );

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectTab = (tab: PrimaryTab) => {
    if (tab !== "Saved") {
      navigation.navigate(tab);
    }
  };

  const handleUnsaveSelected = () => {
    batchToggleNoteField(selectedIds, "isSaved", false);
    setSelectedIds([]);
    setIsSelectMode(false);
  };

  const handleDeleteSelected = () => {
    Alert.alert(
      "Delete Notes",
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
        title={isSelectMode ? `${selectedIds.length} Selected` : "Saved"}
        onMenuPress={!isSelectMode ? () => setMenuVisible(true) : undefined}
        onBackPress={
          isSelectMode
            ? () => {
                setIsSelectMode(false);
                setSelectedIds([]);
              }
            : undefined
        }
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
          savedNotes.length > 0 && isSelectMode ? (
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => {
                if (selectedIds.length === savedNotes.length) {
                  setSelectedIds([]);
                } else {
                  setSelectedIds(savedNotes.map((n) => n.id));
                }
              }}
            >
              <Text style={[styles.headerActionText, { color: theme.accent }]}>
                {selectedIds.length === savedNotes.length ? "Clear" : "All"}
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
        placeholder="Search saved notes..."
      />

      <View style={styles.listWrap}>
        <NoteList
          notes={savedNotes}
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
          onToggleSave={(note) => toggleNoteField(note.id, "isSaved")}
          onMorePress={(note) => setActionNote(note)}
          bottomPadding={100}
          ListEmptyComponent={
            <EmptyNotes
              icon="bookmark-border"
              title="No Saved Notes"
              subtitle="Tap the bookmark icon on any note to keep it handy here."
            />
          }
        />
      </View>

      {isSelectMode ? (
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
            onPress={handleUnsaveSelected}
          >
            <MaterialIcons
              name="bookmark-remove"
              size={20}
              color={theme.accent}
            />
            <Text style={[styles.bottomBtnText, { color: theme.accent }]}>
              Remove Saved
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
      ) : (
        <TabBar activeTab="Saved" onSelectTab={handleSelectTab} />
      )}

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onEdit={() => setIsSelectMode(true)}
        onToggleView={toggleViewMode}
        onCalendarView={() => navigation.navigate("Calendar")}
        onArchived={() => navigation.navigate("Archive")}
        onSettings={() => navigation.navigate("Settings")}
      />

      <NoteActionSheet
        note={actionNote}
        onClose={() => setActionNote(null)}
        onSelectMode={(id) => {
          setIsSelectMode(true);
          setSelectedIds([id]);
        }}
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
