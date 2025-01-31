import * as React from "react";
import { TouchableOpacity, Image, Text, StyleSheet } from "react-native";
import { Color, Padding, FontFamily, FontSize } from "../styles/GlobalStyles";

const AddNoteButton = ({ onPress }) => {
  return (
    <TouchableOpacity
      style={styles.floatingActionButtonAtom}
      onPress={onPress}
    >
      <Image source={require("../../assets/Plus.png")} style={styles.plusIcon} />
      <Text style={styles.addNote}>Add Note</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  floatingActionButtonAtom: {
    right: 16,
    bottom: 16,
    shadowColor: "rgba(0, 0, 0, 0.08)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 7,
    elevation: 7,
    shadowOpacity: 1,
    borderRadius: 74,
    backgroundColor: Color.orangeDarkAccent,
    paddingLeft: Padding.p_base,
    paddingTop: Padding.p_base,
    paddingRight: 24,
    paddingBottom: Padding.p_base,
    justifyContent: "center",
    flexDirection: "row",
    position: "absolute",
  },
  plusIcon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  addNote: {
    lineHeight: 23,
    color: "#fff",
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "left",
    fontSize: FontSize.action_size,
  },
});

export default AddNoteButton;