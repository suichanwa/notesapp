// screens/ViewNoteScreen.tsx
import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Color, Padding, FontFamily, FontSize } from './styles/GlobalStyles';

const ViewNoteScreen = ({ route }) => {
  const navigation = useNavigation();
  const { note } = route.params;
  const [noteTitle, setNoteTitle] = React.useState(note.title);
  const [noteContent, setNoteContent] = React.useState(note.content);
  const [isEditing, setIsEditing] = React.useState(false);

  const handleSave = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      const allNotes = savedNotes ? JSON.parse(savedNotes) : [];
      
      const updatedNotes = allNotes.map(n => 
        n.id === note.id 
          ? { ...n, title: noteTitle.trim(), content: noteContent.trim() }
          : n
      );

      await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
      navigation.goBack();
    } catch (error) {
      console.error('Failed to save note:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>
          {isEditing ? 'Edit Note' : 'View Note'}
        </Text>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={() => {
            if (isEditing) {
              handleSave();
            } else {
              setIsEditing(true);
            }
          }}
        >
          <Text style={styles.saveText}>
            {isEditing ? 'Save' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TextInput
          style={styles.titleInput}
          value={noteTitle}
          onChangeText={setNoteTitle}
          editable={isEditing}
          placeholder="Note Title"
          placeholderTextColor={Color.orangeDarkTextSecondary}
          selectionColor={Color.orangeDarkAccent}
        />
        <TextInput
          style={styles.contentInput}
          value={noteContent}
          onChangeText={setNoteContent}
          editable={isEditing}
          multiline
          textAlignVertical="top"
          placeholder="Start typing..."
          placeholderTextColor={Color.orangeDarkTextSecondary}
          selectionColor={Color.orangeDarkAccent}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  header: {
    height: 104,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Padding.p_base,
    paddingTop: 56,
    borderBottomWidth: 1,
    borderBottomColor: Color.colorDimgray,
  },
  headerButton: {
    minWidth: 80,
    paddingVertical: 8,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
  cancelText: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.action_size,
    fontFamily: FontFamily.body,
  },
  saveText: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.action_size,
    fontFamily: FontFamily.body,
    textAlign: 'right',
  },
  content: {
    flex: 1,
    padding: Padding.p_base,
  },
  titleInput: {
    color: Color.orangeDarkTextHeading,
    fontSize: 24,
    fontFamily: FontFamily.screenHeader,
    padding: 0,
    marginBottom: 16,
  },
  contentInput: {
    flex: 1,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    padding: 0,
    lineHeight: 24,
  }
});

export default ViewNoteScreen;