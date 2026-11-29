import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Note } from "../../../types/app";
import { NoteList } from "../NoteList";
import { EmptyNotes } from "../EmptyNotes";
import { CalendarGrid, CalendarMonthBar } from "./CalendarGrid";
import { FontFamily, FontSize } from "../../styles/GlobalStyles";
import { useTheme } from "../../../util/ThemeContext";

interface CalendarBodyProps {
  selectedDate: Date;
  currentMonth: Date;
  noteDateKeys: Set<string>;
  notesForDate: Note[];
  onSelectDate: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenMonthPicker: () => void;
  onPressToday: () => void;
  onNotePress: (note: Note) => void;
  onToggleSave: (note: Note) => void;
  onMorePress: (note: Note) => void;
}

export const CalendarBody: React.FC<CalendarBodyProps> = ({
  selectedDate,
  currentMonth,
  noteDateKeys,
  notesForDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onOpenMonthPicker,
  onPressToday,
  onNotePress,
  onToggleSave,
  onMorePress,
}) => {
  const { theme } = useTheme();
  const formattedDay = selectedDate.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const header = (
    <View>
      <CalendarMonthBar
        currentMonth={currentMonth}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
        onPressLabel={onOpenMonthPicker}
        onPressToday={onPressToday}
      />
      <CalendarGrid
        selectedDate={selectedDate}
        currentMonth={currentMonth}
        noteDateKeys={noteDateKeys}
        onSelectDate={onSelectDate}
      />
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textHeading }]}>
          {formattedDay}
        </Text>
        <Text style={[styles.sectionCount, { color: theme.textSecondary }]}>
          {notesForDate.length} {notesForDate.length === 1 ? "note" : "notes"}
        </Text>
      </View>
    </View>
  );

  return (
    <NoteList
      notes={notesForDate}
      viewMode="list"
      onNotePress={onNotePress}
      onToggleSave={onToggleSave}
      onMorePress={onMorePress}
      ListHeaderComponent={header}
      bottomPadding={140}
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <EmptyNotes
            icon="event-note"
            title="No Notes on This Day"
            subtitle="Tap + to add a note dated for this day."
          />
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size + 1,
  },
  sectionCount: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  emptyWrap: {
    paddingTop: 28,
  },
});
