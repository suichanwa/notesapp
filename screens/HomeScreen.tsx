import * as React from "react";
import { useState, useRef, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Animated,
  Easing,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRoute } from "@react-navigation/native";
import Menu from "./components/Menu";
import AddNoteButton from "./components/AddNoteButton";
import NoteList from "./components/NoteList";
import SearchBar from "./components/SearchBar";
import { Color, FontFamily, FontSize, Padding, Gap } from "./styles/GlobalStyles";

import Leadingicon from "../assets/leadingIcon_.svg";
import Lupa from "../assets/lupa.svg";
import Filter from "../assets/filter.svg";
import Lock01 from "../assets/Lock.svg";
import Checkcontained from "../assets/check-contained.svg";
import Trailingicon2 from "../assets/trailingIcon2.svg";
import Trailingicon21 from "../assets/trailingIcon2_.svg";

import modalStyles from "./styles/ModalStyles";

const HomeScreen = () => {
  const [notes, setNotes] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [isGridView, setIsGridView] = useState(true);
  const [currentView, setCurrentView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [filteredNotes, setFilteredNotes] = useState(notes);
  const [modalVisible, setModalVisible] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(0)).current;

  const navigation = useNavigation();
  const route = useRoute();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = notes.filter(note =>
      note.title.toLowerCase().includes(query.toLowerCase()) ||
      note.content.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredNotes(filtered);
  };

  const handleCloseSearch = () => {
    setIsSearchVisible(false);
    setSearchQuery('');
    setFilteredNotes(notes);
  };

  useEffect(() => {
    loadNotes();
    loadViewPreference();
  }, []);

  useEffect(() => {
    if (route.params?.initialDate) {
      openModal(route.params.initialDate);
    }
  }, [route.params]);

  useEffect(() => {
    setFilteredNotes(notes);
  }, [notes]);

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

  const saveNotes = async (newNotes) => {
    try {
      await AsyncStorage.setItem("notes", JSON.stringify(newNotes));
    } catch (error) {
      console.error("Failed to save notes:", error);
    }
  };

  const handleSave = async () => {
    if (!noteTitle.trim() && !noteContent.trim()) return;

    const newNote = {
      id: Date.now(),
      title: noteTitle.trim() || "Untitled",
      content: noteContent.trim(),
      createdAt: route.params?.initialDate?.toISOString() || new Date().toISOString(),
      isPinned: false,
      isLocked: false,
      isSaved: false,
      isArchived: false
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    await saveNotes(updatedNotes);

    setNoteTitle("");
    setNoteContent("");
    closeModal();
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

  const displayedNotes = React.useMemo(() => {
    const pinned = filteredNotes.filter((note) => note.isPinned);
    const unpinned = filteredNotes.filter((note) => !note.isPinned);
    return [...pinned, ...unpinned];
  }, [filteredNotes]); 

  const openModal = (initialDate = null) => {
    setModalVisible(true);
    Animated.timing(scaleValue, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(scaleValue, {
      toValue: 0,
      duration: 300,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setNoteTitle("");
      setNoteContent("");
    });
  };

  useFocusEffect(
    React.useCallback(() => {
      loadNotes();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      {/* Search Bar Container */}
      <View style={styles.searchBarContainer}>
        <SearchBar
          isVisible={isSearchVisible}
          searchQuery={searchQuery}
          onSearchChange={handleSearch}
          onClose={handleCloseSearch}
        />
      </View>

      {/* Header */}
      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={toggleMenu}
          >
            <Leadingicon width={24} height={24} />
          </TouchableOpacity>
          <Text style={styles.title}>Notes</Text>
          <View style={[styles.trailingIcon, styles.iconSpaceBlock]}>
            <TouchableOpacity
              onPress={() => setIsSearchVisible(!isSearchVisible)}
              style={styles.iconButton}
            >
              <Lupa width={24} height={24} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("SelectItems")}
              style={styles.iconButton}
            >
              <Filter width={24} height={24} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <View style={[styles.mainContent, styles.mainContentPosition]}>
        <NoteList
          notes={filteredNotes}
          isGridView={isGridView}
        />
        <AddNoteButton onPress={openModal} />
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.bottomTabBarWithLabels}>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => navigation.navigate("HomeScreen")}
          >
            <Trailingicon21 width={24} height={24} style={styles.iconActive} />
            <Text style={[styles.tabText, styles.tabTextActive]}>Notes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => navigation.navigate("TodosScreen")}
          >
            <Checkcontained width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>To-Dos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => navigation.navigate("LockedScreen")}
          >
            <Lock01 width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>Locked</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => navigation.navigate("SavedScreen")}
          >
            <Trailingicon2 width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>Saved</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Add Note Modal */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={modalStyles.centeredView}>
          <Animated.View
            style={[
              modalStyles.modalView,
              { transform: [{ scale: scaleValue }] },
            ]}
          >
            <Text style={modalStyles.modalText}>Add Note</Text>
            <TextInput
              style={modalStyles.titleInput}
              placeholder="Note Title"
              placeholderTextColor={Color.orangeDarkTextSecondary}
              value={noteTitle}
              onChangeText={setNoteTitle}
              selectionColor={Color.orangeDarkAccent}
            />
            <TextInput
              style={modalStyles.contentInput}
              placeholder="Enter your note here"
              placeholderTextColor={Color.orangeDarkTextSecondary}
              value={noteContent}
              onChangeText={setNoteContent}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              selectionColor={Color.orangeDarkAccent}
            />
            <View style={modalStyles.buttonContainer}>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.cancelButton]}
                onPress={closeModal}
              >
                <Text style={modalStyles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.saveButton]}
                onPress={handleSave}
              >
                <Text style={[modalStyles.buttonText, modalStyles.saveButtonText]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  searchBarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 1000,
    backgroundColor: 'transparent',
  },
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  emptyNotes: {
    width: "100%",
    minHeight: 852,
    overflow: "hidden",
    flex: 1,
  },
  barBg: {
    backgroundColor: Color.orangeDarkBg,
    overflow: "hidden",
  },
  iconSpaceBlock: {
    paddingVertical: 8,
  },
  notesTypo: {
    fontFamily: FontFamily.screenHeader,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    fontWeight: "600",
  },
  mainContentPosition: {
    zIndex: 1,
    gap: Gap.gap_sm,
    alignItems: "center",
    flex: 1,
  },
  addNotesPana1ParentPosition: {
    zIndex: 0,
    alignItems: "center",
  },
  archiveTypo: {
    lineHeight: 15,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  navigationBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Padding.p_base,
    paddingTop: 56,
  },
  leadingIcon: {
    flex: 1,
    alignItems: "flex-start",
  },
  trailingIcon: {
    flex: 1,
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  title: {
    flex: 2,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: "600",
    fontSize: 20,
  },
  iconButton: {
    marginLeft: 24,
  },
  bottomTabBarWithLabels: {
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
    paddingBottom: 10,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    zIndex: 998,
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tab1: {
    height: 60,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabTextNormal: {
    color: Color.orangeDarkTextSecondary,
  },
  tabTextActive: {
    color: Color.orangeDarkAccent,
  },
  icon: {
    color: Color.orangeDarkTextSecondary,
  },
  iconActive: {
    color: Color.orangeDarkAccent,
  },
  headerNavigationBarWithTit: {
    height: 104,
    zIndex: 2,
  },
  floatingActionButtonAtom: {
    position: 'fixed',
    right: 16,
    bottom: 160,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Color.orangeDarkAccent,
    paddingVertical: Padding.p_base,
    paddingHorizontal: Padding.p_base,
    borderRadius: 32,
    shadowColor: "rgba(0, 0, 0, 0.08)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 7,
    shadowOpacity: 1,
    elevation: 7,
  }
});

export default HomeScreen;