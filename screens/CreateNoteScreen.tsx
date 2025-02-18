// screens/CreateNoteScreen.tsx
import * as React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Color, Padding, FontFamily, FontSize } from './styles/GlobalStyles';

const CreateNoteScreen = ({ route }) => {
  const navigation = useNavigation();
  const [noteTitle, setNoteTitle] = React.useState('');
  const [noteContent, setNoteContent] = React.useState('');
  const [isTitleFocused, setIsTitleFocused] = React.useState(false);
  const initialDate = route.params?.initialDate;

  const handleTitleChange = (text: string) => {
    setNoteTitle(text);
  };

  const handleTitleFocus = () => {
    setIsTitleFocused(true);
    if (noteTitle === 'Untitled') {
      setNoteTitle('');
    }
  };

  const handleTitleBlur = () => {
    setIsTitleFocused(false);
    if (!noteTitle.trim()) {
      setNoteTitle('Untitled');
    }
  };

  const handleSave = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      const existingNotes = savedNotes ? JSON.parse(savedNotes) : [];

      const newNote = {
        id: Date.now(),
        title: noteTitle.trim() || 'Untitled',
        content: noteContent.trim(),
        createdAt: initialDate?.toISOString() || new Date().toISOString(),
        isPinned: false,
        isLocked: false,
        isSaved: false,
        isArchived: false
      };

      const updatedNotes = [...existingNotes, newNote];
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
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Note</Text>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={handleSave}
        >
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <TextInput
            style={[
              styles.titleInput,
              !isTitleFocused && !noteTitle && styles.placeholderTitle
            ]}
            placeholder="Enter note title"
            placeholderTextColor={Color.orangeDarkTextSecondary}
            value={noteTitle}
            onChangeText={handleTitleChange}
            onFocus={handleTitleFocus}
            onBlur={handleTitleBlur}
            selectionColor={Color.orangeDarkAccent}
          />
          {!isTitleFocused && !noteTitle && (
            <Text style={styles.untitledHint}>
              (Will be saved as "Untitled" if left empty)
            </Text>
          )}
        </View>
        <TextInput
          style={styles.contentInput}
          placeholder="Start typing..."
          placeholderTextColor={Color.orangeDarkTextSecondary}
          value={noteContent}
          onChangeText={setNoteContent}
          multiline
          textAlignVertical="top"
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
  titleContainer: {
    marginBottom: 16,
  },
  titleInput: {
    color: Color.orangeDarkTextHeading,
    fontSize: 24,
    fontFamily: FontFamily.screenHeader,
    padding: 0,
  },
  placeholderTitle: {
    color: Color.orangeDarkTextSecondary,
  },
  untitledHint: {
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.body,
    marginTop: 4,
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

export default CreateNoteScreen;