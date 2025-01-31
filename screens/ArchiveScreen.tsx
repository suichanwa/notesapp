import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import NoteList from "./components/NoteList";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import Editcontained from "../assets/editcontained.svg";

const ArchiveScreen = () => {
  const navigation = useNavigation();
  const [notes, setNotes] = React.useState([]);
  const [selectedNotes, setSelectedNotes] = React.useState([]);
  const [isGridView, setIsGridView] = React.useState(true);
  const [selectionMode, setSelectionMode] = React.useState(false);

  // Load archived notes when screen is focused
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadArchivedNotes();
    });

    return unsubscribe;
  }, [navigation]);

  // Also load on initial mount
  React.useEffect(() => {
    loadArchivedNotes();
  }, []);

  const loadArchivedNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      if (savedNotes) {
        const allNotes = JSON.parse(savedNotes);
        // Filter only archived notes
        const archivedNotes = allNotes.filter(note => note.isArchived);
        console.log("All notes:", allNotes);
        console.log("Archived notes:", archivedNotes);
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
          
          // Remove archived flag from selected notes and update them
          selectedNotes.forEach(index => {
            const noteToUnarchive = { ...updatedNotes[index], isArchived: false };
            allNotes = allNotes.map(note => 
              note.id === noteToUnarchive.id ? noteToUnarchive : note
            );
          });

          // Filter out unarchived notes from the archive view
          const remainingArchivedNotes = updatedNotes.filter((_, index) => 
            !selectedNotes.includes(index)
          );
          
          // Save all notes back to storage
          await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
          
          // Update local state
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
          
          // Get IDs of notes to delete
          const noteIdsToDelete = selectedNotes.map(index => notes[index].id);
          
          // Filter out deleted notes from all notes
          allNotes = allNotes.filter(note => !noteIdsToDelete.includes(note.id));
          
          // Save updated notes
          await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
          
          // Update local state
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
      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.notes, styles.notesTypo]}>Back</Text>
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

      {selectionMode && notes.length > 0 && (
        <View style={styles.bottomTabBarWithLabels}>
          <View style={styles.tabs}>
            <TouchableOpacity 
              style={styles.tab}
              onPress={() => handleAction('unarchive')}
            >
              <Text style={styles.tabText}>Unarchive</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, styles.deleteTab]}
              onPress={() => handleAction('delete')}
            >
              <Text style={[styles.tabText, styles.deleteText]}>Delete</Text>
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
  notes: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  notesTypo: {
    letterSpacing: -0.1,
    lineHeight: 20,
  },
  mainContent: {
    flex: 1,
    padding: Padding.p_base,
  },
  bottomTabBarWithLabels: {
    padding: Padding.p_base,
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: 20,
  },
  tab: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  tabText: {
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