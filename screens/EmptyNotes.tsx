import * as React from "react";
import { Text, View, Image, TouchableOpacity, Modal, StyleSheet, TextInput, Button } from "react-native";
import Leadingicon from "../assets/leadingIcon_.svg";
import Trailingicon1 from "../assets/trailingIcon1_.svg";
import Trailingicon2 from "../assets/trailingIcon2.svg";
import Lock01 from "../assets/Lock.svg";
import Checkcontained from "../assets/check-contained.svg";
import Trailingicon21 from "../assets/trailingIcon2_.svg";
import Lupa from "../assets/lupa.svg";
import Filter from "../assets/filter.svg";

import styles from "./styles/EmptyNotesStyles.ts";

const EmptyNotes = () => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [note, setNote] = React.useState("");

  const handleSave = () => {
    // Save the note logic here
    console.log("Note saved:", note);
    setModalVisible(false);
  };

  return (
    <View style={[styles.emptyNotes, styles.barBg]}>
      <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
        <View style={styles.navigationBar}>
          <View style={[styles.leadingIcon, styles.iconSpaceBlock]}>
            <Leadingicon width={24} height={24} />
          </View>
          <Text style={[styles.notes, styles.notesTypo]} numberOfLines={1}>
            Notes
          </Text>
          <View style={[styles.trailingIcon, styles.iconSpaceBlock]}>
            <Lupa width={24} height={24} style={styles.iconWithMargin} />
            <Filter width={24} height={24} style={styles.iconWithMargin} />
          </View>
        </View>
      </View>
      <View style={[styles.mainContent, styles.mainContentPosition]}>
        <TouchableOpacity
          style={[styles.floatingActionButtonAtom, styles.mainContentPosition]}
          onPress={() => setModalVisible(true)}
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
          <Text style={[styles.nothingHere, styles.notesTypo]}>
            Nothing here: (
          </Text>
          <Text style={styles.thereAreNo}>
            There are no available notes yet, it’s time to create one!
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.bottomTabBarWithLabels,
          styles.addNotesPana1ParentPosition,
        ]}
      >
        <View style={styles.tabs}>
          <View style={styles.tab1}>
            <Trailingicon21 width={24} height={24} style={styles.icon} />
            <Text style={[styles.notes1, styles.archiveTypo]}>Notes</Text>
          </View>
          <View style={styles.tab1}>
            <Checkcontained width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive, styles.archiveTypo]}>To-Dos</Text>
          </View>
          <View style={styles.tab1}>
            <Lock01 width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive1, styles.archiveTypo]}>Locked</Text>
          </View>
          <View style={styles.tab1}>
            <Trailingicon2 width={24} height={24} style={styles.icon} />
            <Text style={[styles.archive2, styles.archiveTypo]}>Saved</Text>
          </View>
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
        }}
      >
        <View style={modalStyles.centeredView}>
          <View style={modalStyles.modalView}>
            <Text style={modalStyles.modalText}>Add Note</Text>
            <TextInput
              style={modalStyles.input}
              placeholder="Enter your note here"
              value={note}
              onChangeText={setNote}
            />
            <Button title="Save" onPress={handleSave} />
            <Button title="Cancel" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
    fontSize: 24,
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 8,
    width: 200,
  },
});

export default EmptyNotes;