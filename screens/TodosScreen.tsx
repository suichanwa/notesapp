import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import TabBar from "./components/TabBar";
import Leadingicon from "../assets/leadingIcon_.svg";
import Menu from "./components/Menu";
import { RootStackParamList } from "../types/app";

const TodosScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('list');

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  const handleViewChange = async (newView: string) => {
    setCurrentView(newView);
    try {
      await AsyncStorage.setItem('preferredView', newView);
    } catch (error) {
      console.error('Failed to save view preference:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Menu
        menuVisible={menuVisible}
        toggleMenu={toggleMenu}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.leadingIcon, styles.iconSpaceBlock]}
          onPress={toggleMenu}
        >
          <Leadingicon width={24} height={24} style={styles.icon} />
        </TouchableOpacity>
        <Text style={styles.title}>To-Do List</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.developmentText}>в разработке нахуй</Text>
      </View>

      <TabBar activeTab="todos" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.orangeDarkBg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Padding.p_base,
    paddingTop: 56,
    backgroundColor: Color.orangeDarkBg,
  },
  leadingIcon: {
    flex: 1,
    alignItems: "flex-start",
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
  placeholder: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 60,
  },
  developmentText: {
    color: Color.orangeDarkTextHeading,
    fontSize: 24,
    fontFamily: FontFamily.screenHeader,
    textAlign: 'center',
  }
});

export default TodosScreen;
