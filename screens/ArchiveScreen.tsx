import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import NoteList from "./components/NoteList";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import Editcontained from "../assets/editcontained.svg";
import Menu from "./components/Menu";
import TabBar from "./components/TabBar";
import Leadingicon from "../assets/leadingIcon_.svg";

const ArchiveScreen = () => {
  const navigation = useNavigation();
  const [notes, setNotes] = React.useState([]);
  const [selectedNotes, setSelectedNotes] = React.useState([]);
  const [isGridView, setIsGridView] = React.useState(true);
  const [selectionMode, setSelectionMode] = React.useState(false);
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('grid');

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

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadArchivedNotes();
    });
    return unsubscribe;
  }, [navigation]);

  React.useEffect(() => {
    loadArchivedNotes();
  }, []);

  const loadArchivedNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      if (savedNotes) {
        const allNotes = JSON.parse(savedNotes);
        const archivedNotes = allNotes.filter(note => note.isArchived);
        setNotes(archivedNotes);
      }
    } catch (error) {
      console.error("Failed to load archived notes:", error);
    }
  };

  const handleSelectNote = (noteId) => {
    setSelectedNotes(prev => {
      if (prev.includes(noteId)) {
        return prev.filter(id => id !== noteId);
      } else {
        return [...prev, noteId];
      }
    });
  };

  const handleAction = async (action) => {
    if (selectedNotes.length === 0) return;

    let updatedNotes = [...notes];
    
    switch (action) {
      case 'unarchive':
        try {
          const savedNotes = await AsyncStorage.getItem("notes");
          let allNotes = savedNotes ? JSON.parse(savedNotes) : [];
          
          selectedNotes.forEach(index => {
            const noteToUnarchive = { ...updatedNotes[index], isArchived: false };
            allNotes = allNotes.map(note => 
              note.id === noteToUnarchive.id ? noteToUnarchive : note
            );
          });

          const remainingArchivedNotes = updatedNotes.filter((_, index) => 
            !selectedNotes.includes(index)
          );
          
          await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
          
          setNotes(remainingArchivedNotes);
          setSelectedNotes([]);
          setSelectionMode(false);
        } catch (error) {
          console.error("Failed to unarchive notes:", error);
        }
        break;

      case 'delete':
        try {
          const savedNotes = await AsyncStorage.getItem("notes");
          let allNotes = savedNotes ? JSON.parse(savedNotes) : [];
          
          const noteIdsToDelete = selectedNotes.map(index => notes[index].id);
          allNotes = allNotes.filter(note => !noteIdsToDelete.includes(note.id));
          
          await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
          
          const remainingNotes = updatedNotes.filter((_, index) => 
            !selectedNotes.includes(index)
          );
          setNotes(remainingNotes);
          setSelectedNotes([]);
          setSelectionMode(false);
        } catch (error) {
          console.error("Failed to delete notes:", error);
        }
        break;
    }
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    if (selectionMode) {
      setSelectedNotes([]);
    }
  };

  return (
    <View style={[styles.archiveScreen, styles.barBg]}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={toggleMenu}
          >
            <Leadingicon width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
          <Text style={styles.title}>Archived Notes</Text>
          <TouchableOpacity
            style={[styles.trailingIcon, styles.iconSpaceBlock]}
            onPress={toggleSelectionMode}
          >
            <Editcontained width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        <NoteList 
          notes={notes}
          isGridView={isGridView}
          selectable={selectionMode}
          selectedNotes={selectedNotes}
          onSelectNote={handleSelectNote}
        />
      </View>

      <TabBar activeTab="archive" />

      {selectionMode && notes.length > 0 && (
        <View style={styles.actionBar}>
          <View style={styles.actionTabs}>
            <TouchableOpacity 
              style={styles.actionTab}
              onPress={() => handleAction('unarchive')}
            >
              <Text style={styles.actionText}>Unarchive</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionTab, styles.deleteTab]}
              onPress={() => handleAction('delete')}
            >
              <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  archiveScreen: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  barBg: {
    backgroundColor: Color.orangeDarkBg,
    overflow: "hidden",
  },
  headerNavigationBarWithTit: {
    height: 104,
    zIndex: 2,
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
  },
  title: {
    flex: 2,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: "600",
  },
  mainContent: {
    flex: 1,
    padding: Padding.p_base,
    marginBottom: 60,
  },
  actionBar: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
    padding: Padding.p_base,
  },
  actionTabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: 20,
  },
  actionTab: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  actionText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  deleteTab: {
    opacity: 0.8,
  },
  deleteText: {
    color: "#FF453A",
  },
  icon: {
    color: Color.orangeDarkTextHeading,
  },
  iconSpaceBlock: {
    paddingVertical: 8,
  }
});

export default ArchiveScreen;