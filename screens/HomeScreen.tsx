import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Note, NoteFilter, RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { sortAndFilterNotes } from "../util/noteUtils";
import { Header } from "./components/Header";
import { Menu } from "./components/Menu";
import { SearchSection } from "./components/SearchSection";
import { MainContent } from "./components/MainContent";
import { AddNoteButton } from "./components/AddNoteButton";
import { TabBar, PrimaryTab } from "./components/TabBar";
import { FilterSortModal } from "./components/FilterSortModal";
import { NoteActionSheet } from "./components/NoteActionSheet";
import { FontFamily, FontSize } from "./styles/GlobalStyles";

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme } = useTheme();
  const {
    notes,
    settings,
    viewMode,
    toggleViewMode,
    toggleNoteField,
    updateSettings,
  } = useNotes();

  const [menuVisible, setMenuVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState<NoteFilter>("all");
  const [actionNote, setActionNote] = useState<Note | null>(null);

  const visibleNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
        filter: activeFilter,
        searchQuery,
      }),
    [notes, settings.sortBy, activeFilter, searchQuery]
  );

  const hasActiveFilter =
    activeFilter !== "all" || settings.sortBy !== "updatedAt";

  const handleSelectTab = (tab: PrimaryTab) => {
    if (tab !== "Home") {
      navigation.navigate(tab);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Header
        title="Notes"
        onMenuPress={() => setMenuVisible(true)}
        onSearchPress={() => {
          setSearchVisible((prev) => {
            if (prev) setSearchQuery("");
            return !prev;
          });
        }}
        onFilterPress={() => setFilterModalVisible(true)}
        hasActiveFilter={hasActiveFilter}
      />

      <SearchSection
        visible={searchVisible}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClose={() => {
          setSearchQuery("");
          setSearchVisible(false);
        }}
      />

      {hasActiveFilter && (
        <View style={styles.activeFilterBar}>
          <View
            style={[
              styles.filterBadge,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.accent,
              },
            ]}
          >
            <Text style={[styles.filterBadgeText, { color: theme.accent }]}>
              {activeFilter !== "all"
                ? `Filter: ${activeFilter}`
                : "Sort: Time created"}
              {activeFilter !== "all" && settings.sortBy === "createdAt"
                ? " · Created"
                : ""}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setActiveFilter("all");
                updateSettings({ sortBy: "updatedAt" });
              }}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialIcons name="close" size={14} color={theme.accent} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <MainContent
        notes={visibleNotes}
        viewMode={viewMode}
        onNotePress={(note) =>
          navigation.navigate("ViewNote", { noteId: note.id })
        }
        onNoteLongPress={(note) =>
          navigation.navigate("SelectItems", { initialNoteId: note.id })
        }
        onToggleSave={(note) => toggleNoteField(note.id, "isSaved")}
        onMorePress={(note) => setActionNote(note)}
        emptyTitle={
          searchQuery.trim()
            ? "No Matching Notes"
            : activeFilter !== "all"
            ? `No ${activeFilter} notes`
            : "No Notes Yet"
        }
        emptySubtitle={
          searchQuery.trim()
            ? `Nothing found for "${searchQuery.trim()}".`
            : activeFilter !== "all"
            ? "Try changing or clearing your active filter."
            : "Tap the + button to start writing your first note."
        }
        onCreateFirstNote={
          !searchQuery.trim() && activeFilter === "all"
            ? () => navigation.navigate("CreateNote")
            : undefined
        }
      />

      <AddNoteButton onPress={() => navigation.navigate("CreateNote")} />

      <TabBar activeTab="Home" onSelectTab={handleSelectTab} />

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onEdit={() => navigation.navigate("SelectItems")}
        onToggleView={toggleViewMode}
        onCalendarView={() => navigation.navigate("Calendar")}
        onArchived={() => navigation.navigate("Archive")}
        onSettings={() => navigation.navigate("Settings")}
      />

      <FilterSortModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        sortBy={settings.sortBy}
        onChangeSort={(sortBy) => updateSettings({ sortBy })}
        filter={activeFilter}
        onChangeFilter={setActiveFilter}
      />

      <NoteActionSheet
        note={actionNote}
        onClose={() => setActionNote(null)}
        onSelectMode={(noteId) =>
          navigation.navigate("SelectItems", { initialNoteId: noteId })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  activeFilterBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterBadgeText: {
    fontFamily: FontFamily.captions,
    fontSize: FontSize.size_smi - 1,
    textTransform: "capitalize",
  },
});
