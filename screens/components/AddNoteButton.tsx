import * as React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useNavigation } from '@react-navigation/native';
import { Color, Padding, FontFamily, FontSize } from "../styles/GlobalStyles";
import Plus from "../../assets/Plus.svg";

const AddNoteButton = () => {
  const navigation = useNavigation();

  const handlePress = () => {
    navigation.navigate('CreateNote');
  };

  return (
    <TouchableOpacity
      style={styles.floatingActionButtonAtom}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <Plus width={24} height={24} style={styles.plusIcon} />
      <Text style={styles.addNote}>Add Note</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  floatingActionButtonAtom: {
    position: 'absolute',
    right: 16,
    bottom: 90,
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
    zIndex: 999,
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