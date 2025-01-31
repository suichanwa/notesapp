import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import NoteList from "./components/NoteList";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SelectItems = () => {
  const navigation = useNavigation();
  const [notes, setNotes] = React.useState([]);
  const [selectedNotes, setSelectedNotes] = React.useState([]);
  const [isGridView, setIsGridView] = React.useState(true);

  React.useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      if (savedNotes) {
        setNotes(JSON.parse(savedNotes));
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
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

  const handleSelectAll = () => {
    if (selectedNotes.length === notes.length) {
      setSelectedNotes([]);
    } else {
      setSelectedNotes(notes.map((_, index) => index));
    }
  };

  const handleAction = async (action) => {
    let updatedNotes = [...notes];
    
    switch (action) {
      case 'pin':
        selectedNotes.forEach(index => {
          updatedNotes[index] = { ...updatedNotes[index], isPinned: true };
        });
        break;
      case 'lock':
        selectedNotes.forEach(index => {
          updatedNotes[index] = { ...updatedNotes[index], isLocked: true };
        });
        break;
      case 'save':
        selectedNotes.forEach(index => {
          updatedNotes[index] = { ...updatedNotes[index], isSaved: true };
        });
        break;
      case 'delete':
        updatedNotes = updatedNotes.filter((_, index) => !selectedNotes.includes(index));
        break;
    }

    try {
      await AsyncStorage.setItem("notes", JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
      setSelectedNotes([]);
    } catch (error) {
      console.error("Failed to update notes:", error);
    }
  };

  return (
    <View style={[styles.selectItems, styles.barBg]}>
      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.notes, styles.notesTypo]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Select Items</Text>
          <TouchableOpacity
            style={[styles.trailingIcon, styles.iconSpaceBlock]}
            onPress={handleSelectAll}
          >
            <Text style={[styles.notes, styles.notesTypo]}>
              {selectedNotes.length === notes.length ? "Unselect All" : "Select All"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        <NoteList 
          notes={notes}
          isGridView={isGridView}
          selectable={true}
          selectedNotes={selectedNotes}
          onSelectNote={handleSelectNote}
        />
      </View>

      <View style={styles.bottomTabBarWithLabels}>
        <View style={styles.tabs}>
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => handleAction('pin')}
          >
            <Text style={styles.tabText}>Pin</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => handleAction('lock')}
          >
            <Text style={styles.tabText}>Lock</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => handleAction('save')}
          >
            <Text style={styles.tabText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, styles.deleteTab]}
            onPress={() => handleAction('delete')}
          >
            <Text style={[styles.tabText, styles.deleteText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  selectItems: {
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
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: 20,
  },
  tab: {
    alignItems: "center",
  },
  tabText: {
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
  },
  deleteTab: {
    opacity: 0.8,
  },
  deleteText: {
    color: "#FF453A", // System red color for delete
  },
    notesTypo: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    letterSpacing: -0.1,
    lineHeight: 20,
  },
  mainContent: {
    flex: 1,
    padding: Padding.p_base,
  }
});

export default SelectItems;