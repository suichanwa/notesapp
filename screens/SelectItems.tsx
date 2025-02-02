import * as React from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Color } from "./styles/GlobalStyles";
import NoteList from "./components/NoteList"; // [screens/components/NoteList.tsx](screens/components/NoteList.tsx)
import AsyncStorage from "@react-native-async-storage/async-storage";
import SelectHeader from "./components/select/SelectHeader"; // [screens/components/select/SelectHeader.tsx](screens/components/select/SelectHeader.tsx)
import SelectActionBar from "./components/select/SelectActionBar"; // [screens/components/select/SelectActionBar.tsx](screens/components/select/SelectActionBar.tsx)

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
        const allNotes = JSON.parse(savedNotes);
        const nonArchivedNotes = allNotes.filter(note => !note.isArchived);
        setNotes(nonArchivedNotes);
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
    if (selectedNotes.length === 0) return;

    let updatedNotes = [...notes];
    let allNotes;

    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      allNotes = savedNotes ? JSON.parse(savedNotes) : [];

      switch (action) {
        case "pin":
        case "lock":
        case "save":
        case "archive":
          const actionMap = {
            pin: "isPinned",
            lock: "isLocked",
            save: "isSaved",
            archive: "isArchived",
          };

          selectedNotes.forEach((index) => {
            const noteToUpdate = { ...updatedNotes[index], [actionMap[action]]: true };
            allNotes = allNotes.map((note) =>
              note.id === noteToUpdate.id ? noteToUpdate : note
            );
          });

          if (action === "archive") {
            updatedNotes = updatedNotes.filter((_, index) => !selectedNotes.includes(index));
            Alert.alert(
              "Archived",
              `${selectedNotes.length} notes successfully archived`
            );
          }
          break;

        case "delete":
          const noteIdsToDelete = selectedNotes.map((index) => notes[index].id);
          allNotes = allNotes.filter((note) => !noteIdsToDelete.includes(note.id));
          updatedNotes = updatedNotes.filter((_, index) => !selectedNotes.includes(index));
          // If you want to navigate away on delete, uncomment:
          // navigation.goBack();
          break;
      }

      await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
      setNotes(updatedNotes);
      setSelectedNotes([]);
    } catch (error) {
      console.error("Failed to perform action:", error);
    }
  };

  return (
    <View style={styles.container}>
      <SelectHeader
        onCancel={() => navigation.goBack()}
        onSelectAll={handleSelectAll}
        selectedCount={selectedNotes.length}
        totalCount={notes.length}
      />

      <View style={styles.mainContent}>
        <NoteList
          notes={notes}
          isGridView={isGridView}
          selectable={true}
          selectedNotes={selectedNotes}
          onSelectNote={handleSelectNote}
        />
      </View>

      <SelectActionBar onAction={handleAction} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  mainContent: {
    flex: 1,
    paddingBottom: 90, // Keep padding for action bar
  },
});

export default SelectItems;