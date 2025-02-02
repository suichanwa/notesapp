// screens/components/MainContent.tsx
import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import NoteList from './NoteList';
import AddNoteButton from './AddNoteButton';
import { Gap } from '../styles/GlobalStyles';

interface MainContentProps {
  notes: any[];
  isGridView: boolean;
  onUpdateNotes?: (notes: any[]) => void;
}

const MainContent: React.FC<MainContentProps> = ({
  notes,
  isGridView,
  onUpdateNotes
}) => {
  return (
    <View style={styles.container}>
      <NoteList
        notes={notes}
        isGridView={isGridView}
        onUpdateNotes={onUpdateNotes}
      />
      <AddNoteButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 1,
    gap: Gap.gap_sm,
    alignItems: 'center',
  }
});

export default MainContent;