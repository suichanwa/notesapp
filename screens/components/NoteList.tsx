import React from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Note, ViewMode } from "../../types/app";
import { NoteCard } from "./NoteCard";

interface NoteListProps {
  notes: Note[];
  viewMode: ViewMode;
  isSelectMode?: boolean;
  selectedNoteIds?: number[];
  onNotePress: (note: Note) => void;
  onNoteLongPress?: (note: Note) => void;
  onToggleSave?: (note: Note) => void;
  onMorePress?: (note: Note) => void;
  ListHeaderComponent?: React.ReactElement | null;
  ListEmptyComponent?: React.ReactElement | null;
  bottomPadding?: number;
}

export const NoteList: React.FC<NoteListProps> = ({
  notes,
  viewMode,
  isSelectMode = false,
  selectedNoteIds = [],
  onNotePress,
  onNoteLongPress,
  onToggleSave,
  onMorePress,
  ListHeaderComponent,
  ListEmptyComponent,
  bottomPadding = 140,
}) => {
  const isGrid = viewMode === "grid";

  return (
    <FlatList
      key={viewMode}
      data={notes}
      keyExtractor={(item) => String(item.id)}
      numColumns={isGrid ? 2 : 1}
      columnWrapperStyle={isGrid ? styles.columnWrapper : undefined}
      contentContainerStyle={[
        styles.contentContainer,
        notes.length === 0 && styles.emptyContainer,
        { paddingBottom: bottomPadding },
      ]}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      renderItem={({ item }) => (
        <NoteCard
          note={item}
          viewMode={viewMode}
          isSelectMode={isSelectMode}
          isSelected={selectedNoteIds.includes(item.id)}
          onPress={() => onNotePress(item)}
          onLongPress={
            onNoteLongPress ? () => onNoteLongPress(item) : undefined
          }
          onToggleSave={onToggleSave ? () => onToggleSave(item) : undefined}
          onMorePress={onMorePress ? () => onMorePress(item) : undefined}
        />
      )}
    />
  );
};

export const NoteListSpacer: React.FC = () => <View style={{ height: 4 }} />;

const styles = StyleSheet.create({
  contentContainer: {
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: "space-between",
    gap: 10,
  },
});
