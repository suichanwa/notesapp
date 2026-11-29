import React from "react";
import { View, StyleSheet } from "react-native";
import { Note, ViewMode } from "../../types/app";
import { NoteList } from "./NoteList";
import { EmptyNotes } from "./EmptyNotes";

interface MainContentProps {
  notes: Note[];
  viewMode: ViewMode;
  onNotePress: (note: Note) => void;
  onNoteLongPress?: (note: Note) => void;
  onToggleSave?: (note: Note) => void;
  onMorePress?: (note: Note) => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  onCreateFirstNote?: () => void;
}

export const MainContent: React.FC<MainContentProps> = ({
  notes,
  viewMode,
  onNotePress,
  onNoteLongPress,
  onToggleSave,
  onMorePress,
  emptyTitle,
  emptySubtitle,
  onCreateFirstNote,
}) => {
  return (
    <View style={styles.container}>
      <NoteList
        notes={notes}
        viewMode={viewMode}
        onNotePress={onNotePress}
        onNoteLongPress={onNoteLongPress}
        onToggleSave={onToggleSave}
        onMorePress={onMorePress}
        ListEmptyComponent={
          <EmptyNotes
            title={emptyTitle}
            subtitle={emptySubtitle}
            actionLabel={onCreateFirstNote ? "Create Note" : undefined}
            onAction={onCreateFirstNote}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
