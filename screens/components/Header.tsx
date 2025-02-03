// screens/components/Header.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Color, Padding, FontFamily, FontSize } from '../styles/GlobalStyles';
import Leadingicon from "../../assets/leadingIcon_.svg";
import Lupa from "../../assets/lupa.svg";
import Filter from "../../assets/filter.svg";

interface HeaderProps {
  onMenuPress: () => void;
  onSearchPress: () => void;
  onFilterPress: () => void;
  onNavigate: (screen: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  onMenuPress,
  onSearchPress,
  onFilterPress
}) => {
  return (
    <View style={[styles.headerNavigationBarWithTit, styles.barBg]}>
      <View style={styles.navigationBar}>
        <TouchableOpacity
          style={[styles.leadingIcon, styles.iconSpaceBlock]}
          onPress={onMenuPress}
        >
          <Leadingicon width={24} height={24} />
        </TouchableOpacity>
        
        <Text style={styles.title}>Notes</Text>
        
        <View style={[styles.trailingIcon, styles.iconSpaceBlock]}>
          <TouchableOpacity
            onPress={onSearchPress}
            style={styles.iconButton}
          >
            <Lupa width={24} height={24} />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={onFilterPress}
            style={styles.iconButton}
          >
            <Filter width={24} height={24} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerNavigationBarWithTit: {
    height: 104,
    zIndex: 2,
  },
  barBg: {
    backgroundColor: Color.orangeDarkBg,
    overflow: "hidden",
  },
  navigationBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Padding.p_base,
    paddingTop: 56,
  },
  leadingIcon: {
    flex: 1,
    alignItems: "flex-start",
  },
  trailingIcon: {
    flex: 1,
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  title: {
    flex: 2,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: "600",
  },
  iconButton: {
    marginLeft: 24,
  },
  iconSpaceBlock: {
    paddingVertical: 8,
  }
});


export default Header;