// screens/components/SearchSection.tsx
import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import SearchBar from './SearchBar';

interface SearchSectionProps {
  isVisible: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClose: () => void;
}

const SearchSection: React.FC<SearchSectionProps> = ({
  isVisible,
  searchQuery,
  onSearchChange,
  onClose
}) => {
  return (
    <View style={styles.container}>
      <SearchBar
        isVisible={isVisible}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onClose={onClose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 1000,
    backgroundColor: 'transparent',
  }
});

export default SearchSection;