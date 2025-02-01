import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Color } from './styles/GlobalStyles';
import AddNoteButton from './components/AddNoteButton';
import DatePicker from './components/DatePicker';
import Menu from './components/Menu';
import TabBar from './components/TabBar';
import CalendarHeader from './components/calendar/CalendarHeader';
import CalendarBody from './components/calendar/CalendarBody';

const CalendarScreen = () => {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [notes, setNotes] = React.useState([]);
  const [filteredNotes, setFilteredNotes] = React.useState([]);
  const [datePickerVisible, setDatePickerVisible] = React.useState(false);
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('list');
  const [searchQuery, setSearchQuery] = React.useState('');

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  const handleViewChange = async (newView: string) => {
    setCurrentView(newView);
    try {
      await AsyncStorage.setItem('preferredView', newView);
    } catch (error) {
      console.error('Failed to save view preference:', error);
    }
  };

  React.useEffect(() => {
    loadNotes();
  }, []);

  React.useEffect(() => {
    filterNotesByDateAndSearch();
  }, [selectedDate, notes, searchQuery]);

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      if (savedNotes) {
        const allNotes = JSON.parse(savedNotes);
        setNotes(allNotes.filter((note) => !note.isArchived));
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  const filterNotesByDateAndSearch = () => {
    const filtered = notes.filter((note) => {
      const noteDate = new Date(note.createdAt);
      const dateMatch =
        noteDate.getDate() === selectedDate.getDate() &&
        noteDate.getMonth() === selectedDate.getMonth() &&
        noteDate.getFullYear() === selectedDate.getFullYear();

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const titleMatch = note.title.toLowerCase().includes(query);
        const contentMatch = note.content.toLowerCase().includes(query);
        return dateMatch && (titleMatch || contentMatch);
      }

      return dateMatch;
    });
    setFilteredNotes(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <View style={styles.container}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <CalendarHeader 
        onMenuPress={toggleMenu}
        onCalendarPress={() => setDatePickerVisible(true)}
        title="Calendar"
        onSearch={handleSearch}
      />

      <CalendarBody
        selectedDate={selectedDate}
        notes={notes}
        filteredNotes={filteredNotes}
        onSelectDate={setSelectedDate}
      />

      <AddNoteButton
        onPress={() => {
          navigation.navigate('HomeScreen', { initialDate: selectedDate });
        }}
      />

      <TabBar activeTab="calendar" />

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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
});

export default CalendarScreen;