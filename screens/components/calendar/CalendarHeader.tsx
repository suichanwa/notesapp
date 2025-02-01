import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Color, Padding, FontFamily, FontSize } from '../../styles/GlobalStyles';
import Leadingicon from "../../../assets/leadingIcon_.svg";
import CalendarIcon from "../../../assets/Calendar.svg";
import Lupa from "../../../assets/lupa.svg";
import Filter from "../../../assets/filter.svg";
import SearchBar from '../SearchBar';

interface CalendarHeaderProps {
  onMenuPress: () => void;
  onCalendarPress: () => void;
  title: string;
  onSearch: (query: string) => void;
}

const CalendarHeader = ({ onMenuPress, onCalendarPress, title, onSearch }: CalendarHeaderProps) => {
  const [isSearchVisible, setIsSearchVisible] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch(query);
  };

  const handleCloseSearch = () => {
    setIsSearchVisible(false);
    setSearchQuery('');
    onSearch('');
  };

  return (
    <View>
      <SearchBar
        isVisible={isSearchVisible}
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        onClose={handleCloseSearch}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={[styles.leadingIcon, styles.iconSpaceBlock]}
            onPress={onMenuPress}
          >
            <Leadingicon width={24} height={24} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, styles.iconSpaceBlock]}
            onPress={onCalendarPress}
          >
            <CalendarIcon width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.iconButton, styles.iconSpaceBlock]}
            onPress={() => setIsSearchVisible(!isSearchVisible)}
          >
            <Lupa width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, styles.iconSpaceBlock]}
            onPress={() => console.log("Filter clicked")}
          >
            <Filter width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Padding.p_base,
    paddingTop: 56,
    backgroundColor: Color.orangeDarkBg,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  leadingIcon: {
    alignItems: "flex-start",
  },
  iconButton: {
    marginLeft: 24,
  },
  icon: {
    color: Color.orangeDarkTextHeading,
  },
  iconSpaceBlock: {
    paddingVertical: 8,
  },
  title: {
    flex: 2,
    textAlign: 'center',
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
});

export default CalendarHeader;