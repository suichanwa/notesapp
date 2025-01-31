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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import Menu from "./components/Menu";
import AddNoteButton from "./components/AddNoteButton";
import NoteList from "./components/NoteList";
import { Color } from "./styles/GlobalStyles";

// Import SVG files 
import Leadingicon from "../assets/leadingIcon_.svg";
import Trailingicon1 from "../assets/trailingIcon1_.svg";
import Trailingicon2 from "../assets/trailingIcon2.svg";
import Lock01 from "../assets/Lock.svg";
import Checkcontained from "../assets/check-contained.svg";
import Trailingicon21 from "../assets/trailingIcon2_.svg";
import Lupa from "../assets/lupa.svg";
import Filter from "../assets/filter.svg";

import styles from "./styles/EmptyNotesStyles";
import modalStyles from "./styles/ModalStyles";

const HomeScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [notes, setNotes] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [isGridView, setIsGridView] = useState(true);
  const scaleValue = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  useEffect(() => {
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
    createdAt: new Date().toISOString(),
    isPinned: false,
    isLocked: false,
    isSaved: false,
    isArchived: false // Add this line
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

  const toggleView = () => {
    setIsGridView(!isGridView);
  };

  const openModal = () => {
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

  return (
    <View style={[styles.emptyNotes, styles.barBg]}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        toggleView={toggleView}
        isGridView={isGridView}
      />

      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={toggleMenu}
          >
            <Leadingicon width={24} height={24} />
          </TouchableOpacity>
          <Text style={[styles.notes, styles.notesTypo]} numberOfLines={1}>
            Notes
          </Text>
          <View style={[styles.trailingIcon, styles.iconSpaceBlock]}>
            <TouchableOpacity
              onPress={() => console.log("Search icon clicked")}
            >
              <Lupa width={24} height={24} style={styles.iconWithMargin} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("SelectItems")}
            >
              <Filter width={24} height={24} style={styles.iconWithMargin} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={[styles.mainContent, styles.mainContentPosition]}>
        <NoteList notes={notes} isGridView={isGridView} />
        <AddNoteButton onPress={openModal} />
      </View>

      <View style={[styles.bottomTabBarWithLabels, styles.addNotesPana1ParentPosition]}>
        <View style={styles.tabs}>
          <TouchableOpacity style={styles.tab1}>
            <Trailingicon21 width={24} height={24} style={styles.icon} />
            <Text style={[styles.notes1, styles.archiveTypo]}>Notes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Checkcontained width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive, styles.archiveTypo]}>To-Dos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Lock01 width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive1, styles.archiveTypo]}>Locked</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab1}>
            <Trailingicon2 width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive2, styles.archiveTypo]}>Saved</Text>
          </TouchableOpacity>
        </View>
      </View>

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
                <Text style={[modalStyles.buttonText, { color: Color.orangeDarkTextHeading }]}>
                  Cancel
                </Text>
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

export default HomeScreen;