import React from "react";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../types/app";
import { useNotes } from "../store";
import { NoteEditor } from "./components/NoteEditor";

type CreateNoteScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "CreateNote">;
  route: RouteProp<RootStackParamList, "CreateNote">;
};

export default function CreateNoteScreen({
  navigation,
  route,
}: CreateNoteScreenProps) {
  const { addNote } = useNotes();
  const initialDate = route.params?.initialDate;
  const initialLocked = route.params?.locked ?? false;

  return (
    <NoteEditor
      initialLocked={initialLocked}
      onSave={(payload) => {
        addNote({
          ...payload,
          createdAt: initialDate,
        });
        navigation.goBack();
      }}
      onCancel={() => navigation.goBack()}
    />
  );
}
