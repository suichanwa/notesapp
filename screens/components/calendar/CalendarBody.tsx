import * as React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Color, Padding } from '../../styles/GlobalStyles';
import MonthYearSelector from './MonthYearSelector';
import CalendarGrid from './CalendarGrid';
import NoteList from '../NoteList';

interface CalendarBodyProps {
  selectedDate: Date;
  notes: any[];
  filteredNotes: any[];
  onSelectDate: (date: Date) => void;
}

const CalendarBody: React.FC<CalendarBodyProps> = ({ selectedDate, notes, filteredNotes, onSelectDate }) => {
  return (
    <ScrollView style={styles.content}>
      <MonthYearSelector selectedDate={selectedDate} />
      <View style={styles.calendarCard}>
        <CalendarGrid
          selectedDate={selectedDate}
          notes={notes}
          onSelectDate={onSelectDate}
        />
      </View>
      <View style={styles.notesList}>
        <NoteList
          notes={filteredNotes}
          isGridView={false}
          selectable={false}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    marginBottom: 60, // Prevent content from being hidden behind the TabBar
  },
  calendarCard: {
    margin: Padding.p_base,
    padding: Padding.p_base,
    backgroundColor: Color.orangeDarkSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  notesList: {
    flex: 1,
    marginTop: Padding.p_base,
    paddingHorizontal: Padding.p_base,
  },
});

export default CalendarBody;