import React, { useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Note, NoteFilter, RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { sortAndFilterNotes } from "../util/noteUtils";
import { CalendarHeader } from "./components/calendar/CalendarHeader";
import { CalendarBody } from "./components/calendar/CalendarBody";
import { toDateKey } from "./components/calendar/CalendarGrid";
import { MonthYearSelector } from "./components/calendar/MonthYearSelector";
import { SearchSection } from "./components/SearchSection";
import { FilterSortModal } from "./components/FilterSortModal";
import { Menu } from "./components/Menu";
import { AddNoteButton } from "./components/AddNoteButton";
import { TabBar, PrimaryTab } from "./components/TabBar";
import { NoteActionSheet } from "./components/NoteActionSheet";

type CalendarScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Calendar">;
};

export default function CalendarScreen({ navigation }: CalendarScreenProps) {
  const { theme } = useTheme();
  const { notes, settings, toggleNoteField, updateSettings } = useNotes();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [monthPickerVisible, setMonthPickerVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState<NoteFilter>("all");
  const [actionNote, setActionNote] = useState<Note | null>(null);

  const activeNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
        filter: activeFilter,
        searchQuery,
      }),
    [notes, settings.sortBy, activeFilter, searchQuery]
  );

  const noteDateKeys = useMemo(() => {
    const set = new Set<string>();
    for (const note of activeNotes) {
      const date = new Date(note.createdAt);
      if (!Number.isNaN(date.getTime())) {
        set.add(toDateKey(date));
      }
    }
    return set;
  }, [activeNotes]);

  const notesForSelectedDate = useMemo(() => {
    const selectedKey = toDateKey(selectedDate);
    return activeNotes.filter((note) => {
      const date = new Date(note.createdAt);
      return !Number.isNaN(date.getTime()) && toDateKey(date) === selectedKey;
    });
  }, [activeNotes, selectedDate]);

  const handlePrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleToday = () => {
    const now = new Date();
    setSelectedDate(now);
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const handleSelectTab = (tab: PrimaryTab) => {
    navigation.navigate(tab);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <CalendarHeader
        onMenuPress={() => setMenuVisible(true)}
        onSearchPress={() => {
          setSearchVisible((prev) => {
            if (prev) setSearchQuery("");
            return !prev;
          });
        }}
        onFilterPress={() => setFilterVisible(true)}
        hasActiveFilter={activeFilter !== "all"}
      />

      <SearchSection
        visible={searchVisible}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClose={() => {
          setSearchQuery("");
          setSearchVisible(false);
        }}
        placeholder="Search calendar notes..."
      />

      <View style={styles.body}>
        <CalendarBody
          selectedDate={selectedDate}
          currentMonth={currentMonth}
          noteDateKeys={noteDateKeys}
          notesForDate={notesForSelectedDate}
          onSelectDate={setSelectedDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onOpenMonthPicker={() => setMonthPickerVisible(true)}
          onPressToday={handleToday}
          onNotePress={(note) =>
            navigation.navigate("ViewNote", { noteId: note.id })
          }
          onToggleSave={(note) => toggleNoteField(note.id, "isSaved")}
          onMorePress={(note) => setActionNote(note)}
        />
      </View>

      <AddNoteButton
        onPress={() =>
          navigation.navigate("CreateNote", {
            initialDate: selectedDate.toISOString(),
          })
        }
      />

      <TabBar activeTab="Home" onSelectTab={handleSelectTab} />

      <MonthYearSelector
        visible={monthPickerVisible}
        currentMonth={currentMonth}
        onSelect={(month, year) => {
          setCurrentMonth(new Date(year, month, 1));
          setSelectedDate(new Date(year, month, 1));
        }}
        onClose={() => setMonthPickerVisible(false)}
      />

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onEdit={() => navigation.navigate("SelectItems")}
        onToggleView={() => navigation.navigate("Home")}
        onCalendarView={() => setMenuVisible(false)}
        onArchived={() => navigation.navigate("Archive")}
        onSettings={() => navigation.navigate("Settings")}
      />

      <FilterSortModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        sortBy={settings.sortBy}
        onChangeSort={(sortBy) => updateSettings({ sortBy })}
        filter={activeFilter}
        onChangeFilter={setActiveFilter}
      />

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
  body: {
    flex: 1,
  },
});
