import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Color, Padding, FontFamily, FontSize } from "./styles/GlobalStyles";
import TabBar from "./components/TabBar";

const SettingsScreen = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.developmentText}>в разработке нахуй</Text>
      </View>

      <TabBar activeTab="settings" />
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
  backButton: {
    color: Color.orangeDarkAccent,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
  placeholder: {
    width: 80,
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

export default SettingsScreen;