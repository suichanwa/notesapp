import * as React from "react";
import { View, StyleSheet, Modal, Text, TouchableOpacity } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Color, FontFamily, FontSize } from "./styles/GlobalStyles";

// Components
import Menu from "./components/Menu";
import Header from "./components/Header";
import SearchSection from "./components/SearchSection";
import MainContent from "./components/MainContent";
import TabBar from "./components/TabBar";

const HomeScreen = () => {
  const [notes, setNotes] = React.useState([]);
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [isGridView, setIsGridView] = React.useState(true);
  const [currentView, setCurrentView] = React.useState('grid');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearchVisible, setIsSearchVisible] = React.useState(false);
  const [filteredNotes, setFilteredNotes] = React.useState(notes);
  const [filterModalVisible, setFilterModalVisible] = React.useState(false);
  const [activeFilters, setActiveFilters] = React.useState({
    pinned: false,
    saved: false,
    locked: false
  });
  
  const navigation = useNavigation();
  const route = useRoute();

  React.useEffect(() => {
    loadNotes();
    loadViewPreference();
  }, []);

  React.useEffect(() => {
    applyFilters();
  }, [notes, activeFilters, searchQuery]);

  useFocusEffect(
    React.useCallback(() => {
      loadNotes();
    }, [])
  );

  const loadViewPreference = async () => {
    try {
      const savedView = await AsyncStorage.getItem('preferredView');
      if (savedView) {
        setCurrentView(savedView);
        setIsGridView(savedView === 'grid');
      }
    } catch (error) {
      console.error('Failed to load view preference:', error);
    }
  };

  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem("notes");
      if (storedNotes) {
        const parsedNotes = JSON.parse(storedNotes);
        const nonArchivedNotes = parsedNotes.filter((note) => !note.isArchived);
        setNotes(nonArchivedNotes);
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
    }
  };

  const applyFilters = () => {
    let filtered = [...notes];
    
    // Apply active filters
    if (activeFilters.pinned) {
      filtered = filtered.filter(note => note.isPinned);
    }
    if (activeFilters.saved) {
      filtered = filtered.filter(note => note.isSaved);
    }
    if (activeFilters.locked) {
      filtered = filtered.filter(note => note.isLocked);
    }
    
    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredNotes(filtered);
  };

  const handleFilterToggle = (filterType) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterType]: !prev[filterType]
    }));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCloseSearch = () => {
    setIsSearchVisible(false);
    setSearchQuery('');
  };

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  const handleViewChange = async (newView) => {
    setCurrentView(newView);
    setIsGridView(newView === 'grid');
    try {
      await AsyncStorage.setItem('preferredView', newView);
    } catch (error) {
      console.error('Failed to save view preference:', error);
    }
  };

  const handleUpdateNotes = (updatedNotes) => {
    setNotes(updatedNotes.filter(note => !note.isArchived));
  };

  return (
    <View style={styles.container}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <SearchSection
        isVisible={isSearchVisible}
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        onClose={handleCloseSearch}
      />

      <Header
        onMenuPress={toggleMenu}
        onSearchPress={() => setIsSearchVisible(!isSearchVisible)}
        onFilterPress={() => setFilterModalVisible(true)}
      />

      <MainContent
        notes={filteredNotes}
        isGridView={isGridView}
        onUpdateNotes={handleUpdateNotes}
      />

      <TabBar activeTab="notes" />

      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.filterModal}>
            <Text style={styles.filterTitle}>Filter Notes</Text>
            
            <TouchableOpacity 
              style={[styles.filterOption, activeFilters.pinned && styles.filterOptionActive]}
              onPress={() => handleFilterToggle('pinned')}
            >
              <Text style={[styles.filterText, activeFilters.pinned && styles.filterTextActive]}>
                Pinned Notes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterOption, activeFilters.saved && styles.filterOptionActive]}
              onPress={() => handleFilterToggle('saved')}
            >
              <Text style={[styles.filterText, activeFilters.saved && styles.filterTextActive]}>
                Saved Notes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterOption, activeFilters.locked && styles.filterOptionActive]}
              onPress={() => handleFilterToggle('locked')}
            >
              <Text style={[styles.filterText, activeFilters.locked && styles.filterTextActive]}>
                Locked Notes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterModal: {
    width: '80%',
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  filterTitle: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    marginBottom: 16,
  },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  filterOptionActive: {
    backgroundColor: Color.orangeDarkAccent,
  },
  filterText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  filterTextActive: {
    color: Color.orangeDarkBg,
  },
  closeButton: {
    marginTop: 8,
    padding: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
});

export default HomeScreen;