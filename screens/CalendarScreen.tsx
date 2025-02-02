import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Color, Padding, FontFamily, FontSize, Border } from './styles/GlobalStyles';

// Components
import Menu from './components/Menu';
import TabBar from './components/TabBar';
import DatePicker from './components/DatePicker';
import CalendarHeader from './components/calendar/CalendarHeader';
import CalendarBody from './components/calendar/CalendarBody';
import SearchSection from './components/SearchSection';

const CalendarScreen = () => {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [notes, setNotes] = React.useState([]);
  const [filteredNotes, setFilteredNotes] = React.useState([]);
  const [datePickerVisible, setDatePickerVisible] = React.useState(false);
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearchVisible, setIsSearchVisible] = React.useState(false);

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

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCloseSearch = () => {
    setIsSearchVisible(false);
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      {/* Menu */}
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView="list"
        onViewChange={() => {}}
      />

      {/* Search Bar */}
      <SearchSection
        isVisible={isSearchVisible}
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        onClose={handleCloseSearch}
      />

      {/* Calendar Header */}
      <CalendarHeader
        onMenuPress={toggleMenu}
        onCalendarPress={() => setDatePickerVisible(true)}
        title="Calendar"
        onSearch={handleSearch}
      />

      {/* Calendar Body with Notes */}
      <CalendarBody
        selectedDate={selectedDate}
        notes={notes}
        filteredNotes={filteredNotes}
        onSelectDate={setSelectedDate}
      />

      {/* Date Picker Modal */}
      <DatePicker
        visible={datePickerVisible}
        onClose={() => setDatePickerVisible(false)}
        onSelect={(date) => {
          setSelectedDate(date);
          setDatePickerVisible(false);
        }}
        selectedDate={selectedDate}
      />

      {/* Bottom Tab Bar */}
      <TabBar activeTab="calendar" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
    minHeight: 852,
    overflow: "hidden",
  },
  barBg: {
    backgroundColor: Color.orangeDarkBg,
    overflow: "hidden",
  },
  iconSpaceBlock: {
    paddingBottom: Padding.p_5xs,
    paddingTop: Padding.p_5xs,
    width: 80,
    flexDirection: "row",
  },
  content: {
    flex: 1,
    marginBottom: 60,
  },
  calendarCard: {
    margin: Padding.p_base,
    padding: Padding.p_base,
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: Border.br_xs,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  notesList: {
    flex: 1,
    paddingHorizontal: Padding.p_base,
  },
  filterButton: {
    marginLeft: 24,
  },
  calendarInnerLayout: {
    paddingBottom: Padding.p_xs,
    borderRadius: Border.br_xs,
    paddingTop: Padding.p_9xs,
    alignSelf: "stretch",
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingHorizontal: Padding.p_xs,
  },
  week: {
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1,
  },
  dayText: {
    letterSpacing: -0.1,
    fontFamily: FontFamily.body,
    lineHeight: 23,
    fontSize: FontSize.header5_size,
    textAlign: "right",
    color: Color.orangeDarkTextHeading,
  },
  dayHeader: {
    fontSize: FontSize.size_smi,
    color: Color.orangeDarkSecondary,
    fontFamily: FontFamily.action,
    fontWeight: "500",
    textAlign: "center",
  },
  selectedDay: {
    backgroundColor: Color.orangeDarkAccent,
    borderRadius: Border.br_3xs,
  },
  selectedDayText: {
    color: Color.orangeDarkBg,
  },
  dayWithEvent: {
    borderWidth: 1,
    borderColor: Color.orangeDarkAccent,
    borderRadius: Border.br_3xs,
  }
});

export default CalendarScreen;