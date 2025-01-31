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
    // Filter and update only non-archived notes in the list
    const nonArchivedNotes = updatedNotes.filter(note => !note.isArchived);
    onUpdateNotes && onUpdateNotes(nonArchivedNotes);
  };

  return (
    <View style={styles.container}>
      {notes.length === 0 ? (
        <>
          <Text style={styles.nothingHere}>Nothing here :(</Text>
          <Text style={styles.thereAreNo}>
            There are no available notes yet, it's time to create one!
          </Text>
        </>
      ) : (
        <View style={styles.newsTwoCardMediumHorizontaParent}>
          <FlatList
            data={notes}
            keyExtractor={(item) => item.id.toString()}
            numColumns={isGridView ? 2 : 1}
            key={isGridView ? 'grid' : 'list'}
            contentContainerStyle={styles.listContainer}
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
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  listContainer: {
    padding: Padding.p_base,
  },
  newsTwoCardMediumHorizontaParent: {
    zIndex: 0,
    flexDirection: "row",
    alignSelf: "stretch",
    flex: 1,
  },
  nothingHere: {
    fontSize: 24,
    letterSpacing: -0.6,
    textAlign: "center",
    alignSelf: "stretch",
    color: Color.orangeDarkTextHeading,
  },
  thereAreNo: {
    fontSize: 15,
    letterSpacing: -0.1,
    lineHeight: 20,
    fontFamily: "PublicSans-Regular",
    color: Color.orangeDarkTextSecondary,
    textAlign: "center",
    alignSelf: "stretch",
  },
});

export default NoteList;