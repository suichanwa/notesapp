import * as React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated
} from 'react-native';
import { Color, FontFamily, FontSize, Border } from '../styles/GlobalStyles';
import Lupa from "../../assets/lupa.svg";

interface SearchBarProps {
  isVisible: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClose: () => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  isVisible,
  searchQuery,
  onSearchChange,
  onClose,
  placeholder = "Search notes..."
}) => {
  const [animation] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(animation, {
      toValue: isVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isVisible]);

  const containerWidth = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  const opacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });

  return (
    <Animated.View style={[styles.container, { width: containerWidth, opacity }]}>
      <View style={styles.searchContainer}>
        <Lupa width={20} height={20} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Color.orangeDarkTextSecondary}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoFocus={isVisible}
          selectionColor={Color.orangeDarkAccent}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => onSearchChange('')} style={styles.clearButton}>
            <View style={styles.clearIcon}>
              <View style={[styles.clearIconLine, styles.clearIconLine1]} />
              <View style={[styles.clearIconLine, styles.clearIconLine2]} />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: Color.orangeDarkBg,
    zIndex: 1000,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
    paddingHorizontal: 12,
    height: 45,
  },
  searchIcon: {
    color: Color.orangeDarkTextSecondary,
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  clearButton: {
    padding: 8,
  },
  clearIcon: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearIconLine: {
    position: 'absolute',
    width: 16,
    height: 2,
    backgroundColor: Color.orangeDarkTextSecondary,
    borderRadius: 1,
  },
  clearIconLine1: {
    transform: [{ rotate: '45deg' }],
  },
  clearIconLine2: {
    transform: [{ rotate: '-45deg' }],
  },
});

export default SearchBar;