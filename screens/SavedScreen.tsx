import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import NoteList from "./components/NoteList";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import Editcontained from "../assets/editcontained.svg";
import Lock01 from "../assets/Lock.svg";
import Checkcontained from "../assets/check-contained.svg";
import Trailingicon2 from "../assets/trailingIcon2.svg";
import Trailingicon21 from "../assets/trailingIcon2_.svg";
import { Note, RootStackParamList } from "../types/app";

const SavedScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [notes, setNotes] = React.useState<Note[]>([]);
  const [selectedNotes, setSelectedNotes] = React.useState<number[]>([]);
  const [isGridView, setIsGridView] = React.useState(true);
  const [selectionMode, setSelectionMode] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadSavedNotes();
    });
    return unsubscribe;
  }, [navigation]);

  React.useEffect(() => {
    loadSavedNotes();
  }, []);

  const loadSavedNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      if (savedNotes) {
        const allNotes: Note[] = JSON.parse(savedNotes);
        const bookmarkedNotes = allNotes.filter((note: Note) => note.isSaved);
        setNotes(bookmarkedNotes);
      }
    } catch (error) {
      console.error("Failed to load saved notes:", error);
    }
  };

  const handleSelectNote = (noteId: number) => {
    setSelectedNotes(prev => {
      if (prev.includes(noteId)) {
        return prev.filter(id => id !== noteId);
      } else {
        return [...prev, noteId];
      }
    });
  };

  const handleAction = async (action: "unsave" | "delete") => {
    if (selectedNotes.length === 0) return;

    const updatedNotes = [...notes];
    
    switch (action) {
      case 'unsave':
        try {
          const savedNotes = await AsyncStorage.getItem("notes");
          let allNotes: Note[] = savedNotes ? JSON.parse(savedNotes) : [];
          
          selectedNotes.forEach(index => {
            const noteToUnsave = { ...updatedNotes[index], isSaved: false };
            allNotes = allNotes.map((note: Note) => 
              note.id === noteToUnsave.id ? noteToUnsave : note
            );
          });

          const remainingSavedNotes = updatedNotes.filter((_, index) => 
            !selectedNotes.includes(index)
          );
          
          await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
          
          setNotes(remainingSavedNotes);
          setSelectedNotes([]);
          setSelectionMode(false);
        } catch (error) {
          console.error("Failed to unsave notes:", error);
        }
        break;

      case 'delete':
        try {
          const savedNotes = await AsyncStorage.getItem("notes");
          let allNotes: Note[] = savedNotes ? JSON.parse(savedNotes) : [];
          
          const noteIdsToDelete = selectedNotes.map(index => notes[index].id);
          allNotes = allNotes.filter((note: Note) => !noteIdsToDelete.includes(note.id));
          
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
    <View style={[styles.savedScreen, styles.barBg]}>
      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.notes, styles.notesTypo]}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Saved Notes</Text>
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

      <View style={styles.bottomTabBarWithLabels}>
        <View style={styles.tabs}>
          <TouchableOpacity 
            style={styles.tab1}
            onPress={() => navigation.navigate("HomeScreen")}
          >
            <Trailingicon21 width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>Notes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Checkcontained width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>To-Dos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Lock01 width={24} height={24} style={styles.icon} />
            <Text style={[styles.tabText, styles.tabTextNormal]}>Locked</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Trailingicon2 width={24} height={24} style={styles.iconActive} />
            <Text style={[styles.tabText, styles.tabTextActive]}>Saved</Text>
          </TouchableOpacity>
        </View>
      </View>

      {selectionMode && notes.length > 0 && (
        <View style={styles.actionBar}>
          <View style={styles.actionTabs}>
            <TouchableOpacity 
              style={styles.actionTab}
              onPress={() => handleAction('unsave')}
            >
              <Text style={styles.actionText}>Remove</Text>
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
  savedScreen: {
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
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
    paddingBottom: 10,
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
  iconSpaceBlock: {
    paddingVertical: 8,
  }
});

export default SavedScreen;
