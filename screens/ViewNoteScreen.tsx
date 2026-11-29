import React from "react";
import { View, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../types/app";
import { useNotes } from "../store";
import { useTheme } from "../util/ThemeContext";
import { NoteEditor } from "./components/NoteEditor";
import { Header } from "./components/Header";
import { EmptyNotes } from "./components/EmptyNotes";

type ViewNoteScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "ViewNote">;
  route: RouteProp<RootStackParamList, "ViewNote">;
};

export default function ViewNoteScreen({
  navigation,
  route,
}: ViewNoteScreenProps) {
  const { theme } = useTheme();
  const { getNoteById, updateNote, deleteNotesByIds } = useNotes();
  const note = getNoteById(route.params.noteId);

  if (!note) {
    return (
      <View style={[styles.fallback, { backgroundColor: theme.bg }]}>
        <Header title="Note" onBackPress={() => navigation.goBack()} />
        <EmptyNotes
          icon="error-outline"
          title="Note Not Found"
          subtitle="This note may have been deleted."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <NoteEditor
      initialNote={note}
      onSave={(payload) => {
        updateNote(note.id, payload);
        navigation.goBack();
      }}
      onDelete={() => {
        deleteNotesByIds([note.id]);
        navigation.goBack();
      }}
      onCancel={() => navigation.goBack()}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
  },
});
