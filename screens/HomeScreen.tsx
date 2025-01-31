import * as React from "react";
import { useState, useRef, useEffect } from "react";
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  Animated,
  Easing,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SvgXml } from "react-native-svg";
import Menu from "../components/Menu";
import modalStyles from "./styles/ModalStyles";

import Leadingicon from "../assets/leadingIcon_.svg";
import Trailingicon1 from "../assets/trailingIcon1_.svg";
import Trailingicon2 from "../assets/trailingIcon2.svg";
import Lock01 from "../assets/Lock.svg";
import Checkcontained from "../assets/check-contained.svg";
import Trailingicon21 from "../assets/trailingIcon2_.svg";
import Lupa from "../assets/lupa.svg";
import Filter from "../assets/filter.svg";
import Editcontained from "../assets/editcontained.svg";
import Colorswatch02 from "../assets/color-swatch-02.svg";
import Chevronright from "../assets/chevronright.svg";
import Box from "../assets/box.svg";
import Settings from "../assets/settings.svg";

import styles from "./styles/EmptyNotesStyles.ts";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";

const HomeScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const scaleValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

  const saveNotes = async (newNotes) => {
    try {
      await AsyncStorage.setItem("notes", JSON.stringify(newNotes));
    } catch (error) {
      console.error("Failed to save notes:", error);
    }
  };

  const handleSave = () => {
    const newNotes = [...notes, note];
    setNotes(newNotes);
    saveNotes(newNotes);
    setNote("");
    setModalVisible(false);
  };

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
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
    }).start(() => setModalVisible(false));
  };

  return (
    <View style={[styles.emptyNotes, styles.barBg]}>
      {/* Burger Menu */}
      <Menu menuVisible={menuVisible} toggleMenu={toggleMenu} />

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
              onPress={() => console.log("Filter icon clicked")}
            >
              <Filter width={24} height={24} style={styles.iconWithMargin} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={[styles.mainContent, styles.mainContentPosition]}>
        <TouchableOpacity
          style={[styles.floatingActionButtonAtom, styles.mainContentPosition]}
          onPress={openModal}
        >
          <Image
            source={require("../assets/Plus.png")}
            style={styles.plusIcon}
          />
          <Text style={styles.addNote}>Add Note</Text>
        </TouchableOpacity>
        <View
          style={[
            styles.addNotesPana1Parent,
            styles.addNotesPana1ParentPosition,
          ]}
        >
          {notes.length === 0 ? (
            <>
              <Text style={[styles.nothingHere, styles.notesTypo]}>
                Nothing here: (
              </Text>
              <Text style={styles.thereAreNo}>
                There are no available notes yet, it’s time to create one!
              </Text>
            </>
          ) : (
            <FlatList
              data={notes}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={noteStyles.noteItem}>
                  <Text style={noteStyles.noteText}>{item}</Text>
                </View>
              )}
            />
          )}
        </View>
      </View>
      <View
        style={[
          styles.bottomTabBarWithLabels,
          styles.addNotesPana1ParentPosition,
        ]}
      >
        <View style={styles.tabs}>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => console.log("Notes tab clicked")}
          >
            <Trailingicon21 width={24} height={24} style={styles.icon} />
            <Text style={[styles.notes1, styles.archiveTypo]}>Notes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => console.log("To-Dos tab clicked")}
          >
            <Checkcontained width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive, styles.archiveTypo]}>To-Dos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => console.log("Locked tab clicked")}
          >
            <Lock01 width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive1, styles.archiveTypo]}>Locked</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab1}
            onPress={() => console.log("Saved tab clicked")}
          >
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
              style={modalStyles.input}
              placeholder="Enter your note here"
              value={note}
              onChangeText={setNote}
            />
            <Button title="Save" onPress={handleSave} />
            <Button title="Cancel" onPress={closeModal} />
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const noteStyles = StyleSheet.create({
  noteItem: {
    backgroundColor: Color.orangeDarkSurface,
    padding: 10,
    marginVertical: 8,
    borderRadius: 5,
  },
  noteText: {
    color: Color.orangeDarkTextHeading,
  },
});

export default HomeScreen;