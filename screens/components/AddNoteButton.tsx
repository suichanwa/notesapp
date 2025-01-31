import * as React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Color, Padding, FontFamily, FontSize } from "../styles/GlobalStyles";
import Plus from "../../assets/Plus.svg";

const AddNoteButton = ({ onPress }) => {
  return (
    <TouchableOpacity
      style={styles.floatingActionButtonAtom}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Plus width={24} height={24} style={styles.plusIcon} />
      <Text style={styles.addNote}>Add Note</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  floatingActionButtonAtom: {
    position: 'absolute', // This is the actual style being applied
    right: 16,
    bottom: 90, // This is the value we need to change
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
  },
  plusIcon: {
    marginRight: 8,
    color: '#FFFFFF',
  },
  addNote: {
    color: '#FFFFFF',
    fontSize: FontSize.action_size,
    fontFamily: FontFamily.captions,
    fontWeight: "500",
  },
});

export default AddNoteButton;