import * as React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { Color } from "../styles/GlobalStyles";

const NoteList = ({ notes, isGridView }) => {
  return (
    <View style={styles.container}>
      {notes.length === 0 ? (
        <>
          <Text style={styles.nothingHere}>Nothing here: (</Text>
          <Text style={styles.thereAreNo}>
            There are no available notes yet, it’s time to create one!
          </Text>
        </>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item, index) => index.toString()}
          numColumns={isGridView ? 2 : 1}
          key={isGridView ? 'grid' : 'list'} // Change key to force re-render
          renderItem={({ item }) => (
            <View style={[styles.noteItem, isGridView && styles.gridItem]}>
              <Text style={styles.noteText}>{item}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
  },
  nothingHere: {
    fontSize: 24,
    letterSpacing: -0.6,
    textAlign: "center",
    alignSelf: "stretch",
  },
  thereAreNo: {
    fontSize: 15,
    letterSpacing: -0.1,
    lineHeight: 20,
    fontFamily: "PublicSans-Regular",
    color: "rgba(250, 236, 232, 0.62)",
    textAlign: "center",
    alignSelf: "stretch",
  },
  noteItem: {
    backgroundColor: Color.orangeDarkSurface,
    padding: 10,
    marginVertical: 8,
    borderRadius: 5,
    flex: 1,
    margin: 4,
  },
  gridItem: {
    flex: 0.5,
  },
  noteText: {
    color: Color.orangeDarkTextHeading,
  },
});

export default NoteList;