import * as React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import NoteCard from "./NoteCard";
import { Color, Gap, Padding } from "../styles/GlobalStyles";

interface NoteListProps {
  notes: any[];
  isGridView: boolean;
  selectable?: boolean;
  selectedNotes?: number[];
  onSelectNote?: (index: number) => void;
  onUpdateNotes?: (notes: any[]) => void;
}

const NoteList: React.FC<NoteListProps> = ({ 
  notes, 
  isGridView, 
  selectable = false, 
  selectedNotes = [], 
  onSelectNote,
  onUpdateNotes
}) => {
  const handleUpdateNotes = (updatedNotes: any[]) => {
    const nonArchivedNotes = updatedNotes.filter(note => !note.isArchived);
    onUpdateNotes && onUpdateNotes(nonArchivedNotes);
  };

  return (
    <View style={styles.container}>
      {notes.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.nothingHere}>Nothing here :(</Text>
          <Text style={styles.thereAreNo}>
            There are no available notes yet, it's time to create one!
          </Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id.toString()}
          numColumns={isGridView ? 2 : 1}
          key={isGridView ? 'grid' : 'list'}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={true}
          style={styles.flatList}
          renderItem={({ item, index }) => (
            <NoteCard 
              note={item} 
              isGridView={isGridView}
              selectable={selectable}
              isSelected={selectedNotes.includes(index)}
              onSelect={() => onSelectNote && onSelectNote(index)}
              onUpdate={handleUpdateNotes}
            />
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  listContainer: {
    padding: Padding.p_base,
    paddingBottom: 90, // Add padding at bottom for FAB and TabBar
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Padding.p_base,
  },
  nothingHere: {
    fontSize: 24,
    letterSpacing: -0.6,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    marginBottom: Gap.gap_sm,
  },
  thereAreNo: {
    fontSize: 15,
    letterSpacing: -0.1,
    lineHeight: 20,
    fontFamily: "PublicSans-Regular",
    color: Color.orangeDarkTextSecondary,
    textAlign: "center",
  },
});

export default NoteList;