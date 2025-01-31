import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Color, Padding, FontFamily, FontSize, Border } from './styles/GlobalStyles';
import NoteList from './components/NoteList';
import AddNoteButton from './components/AddNoteButton';
import DatePicker from './components/DatePicker';

const CalendarScreen = () => {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [notes, setNotes] = React.useState([]);
  const [filteredNotes, setFilteredNotes] = React.useState([]);
  const [isGridView, setIsGridView] = React.useState(true);
  const [datePickerVisible, setDatePickerVisible] = React.useState(false);

  React.useEffect(() => {
    loadNotes();
  }, []);

  React.useEffect(() => {
    filterNotesByDate();
  }, [selectedDate, notes]);

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      if (savedNotes) {
        const allNotes = JSON.parse(savedNotes);
        setNotes(allNotes.filter(note => !note.isArchived));
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  const filterNotesByDate = () => {
    const filtered = notes.filter(note => {
      const noteDate = new Date(note.createdAt);
      return (
        noteDate.getDate() === selectedDate.getDate() &&
        noteDate.getMonth() === selectedDate.getMonth() &&
        noteDate.getFullYear() === selectedDate.getFullYear()
      );
    });
    setFilteredNotes(filtered);
  };

  const renderCalendarHeader = () => (
    <View style={styles.calendarHeader}>
      <TouchableOpacity 
        style={styles.monthYearButton}
        onPress={() => setDatePickerVisible(true)}
      >
        <Text style={styles.monthYear}>
          {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </Text>
      </TouchableOpacity>

      <DatePicker
        visible={datePickerVisible}
        onClose={() => setDatePickerVisible(false)}
        onSelect={(date) => {
          setSelectedDate(date);
          setDatePickerVisible(false);
        }}
        selectedDate={selectedDate}
      />
    </View>
  );

  const renderCalendarGrid = () => {
    const daysInMonth = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0
    ).getDate();

    const firstDayOfMonth = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    ).getDay();

    const days = [...Array(daysInMonth + firstDayOfMonth)].map((_, index) => {
      if (index < firstDayOfMonth) return null;
      return index - firstDayOfMonth + 1;
    });

    const hasNoteOnDay = (day) => {
      return notes.some(note => {
        const noteDate = new Date(note.createdAt);
        return noteDate.getDate() === day &&
               noteDate.getMonth() === selectedDate.getMonth() &&
               noteDate.getFullYear() === selectedDate.getFullYear();
      });
    };

    return (
      <View style={styles.calendarGrid}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <Text key={day} style={styles.dayHeader}>{day}</Text>
        ))}
        {days.map((day, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dayCell,
              day === selectedDate.getDate() && styles.selectedDay,
              hasNoteOnDay(day) && styles.dayWithNote
            ]}
            onPress={() => day && setSelectedDate(new Date(
              selectedDate.getFullYear(),
              selectedDate.getMonth(),
              day
            ))}
          >
            {day && (
              <Text style={[
                styles.dayText,
                day === selectedDate.getDate() && styles.selectedDayText
              ]}>
                {day}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Calendar</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {renderCalendarHeader()}
        <View style={styles.calendarCard}>
          {renderCalendarGrid()}
        </View>
        
        <View style={styles.notesList}>
          <NoteList
            notes={filteredNotes}
            isGridView={isGridView}
            selectable={false}
          />
        </View>
      </ScrollView>

      <AddNoteButton onPress={() => {
        navigation.navigate('HomeScreen', { initialDate: selectedDate });
      }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Padding.p_base,
    paddingTop: 56,
    backgroundColor: Color.orangeDarkBg,
  },
  backButton: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
  placeholder: {
    width: 80,
  },
  calendarHeader: {
    padding: Padding.p_base,
    alignItems: 'center',
  },
  monthYearButton: {
    padding: Padding.p_base,
    borderRadius: Border.br_3xs,
    backgroundColor: Color.orangeDarkSystem,
  },
  monthYear: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
  calendarCard: {
    margin: Padding.p_base,
    padding: Padding.p_base,
    backgroundColor: Color.orangeDarkSurface,
    borderRadius: Border.br_base,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dayHeader: {
    width: '14.28%',
    textAlign: 'center',
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    marginBottom: 8,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 1,
    borderRadius: Border.br_3xs,
  },
  selectedDay: {
    backgroundColor: Color.orangeDarkAccent,
  },
  dayWithNote: {
    borderWidth: 1,
    borderColor: Color.orangeDarkAccent,
  },
  dayText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  selectedDayText: {
    color: Color.orangeDarkBg,
  },
  notesList: {
    flex: 1,
    marginTop: Padding.p_base,
    paddingHorizontal: Padding.p_base,
  }
});

export default CalendarScreen;