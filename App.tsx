import React, { useEffect, useMemo } from "react";
import { View, StyleSheet, Platform } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { loadWebFonts } from "./util/loadWebFonts";

import { RootStackParamList } from "./types/app";
import { ThemeProvider, useTheme } from "./util/ThemeContext";
import { NotesProvider } from "./store";

import HomeScreen from "./screens/HomeScreen";
import CreateNoteScreen from "./screens/CreateNoteScreen";
import ViewNoteScreen from "./screens/ViewNoteScreen";
import SelectItems from "./screens/SelectItems";
import CalendarScreen from "./screens/CalendarScreen";
import ArchiveScreen from "./screens/ArchiveScreen";
import SavedScreen from "./screens/SavedScreen";
import TodosScreen from "./screens/TodosScreen";
import LockedScreen from "./screens/LockedScreen";
import SettingsScreen from "./screens/SettingsScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { theme, isDark } = useTheme();

  useEffect(() => {
    loadWebFonts();
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") {
      SystemUI.setBackgroundColorAsync(theme.bg).catch(() => {});
    }
  }, [theme.bg]);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: theme.accent,
        background: theme.bg,
        card: theme.bg,
        text: theme.textHeading,
        border: theme.border,
        notification: theme.accent,
      },
    };
  }, [isDark, theme]);

  return (
    <View style={[styles.outerShell, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.appFrame,
          Platform.OS === "web" && [
            styles.webFrame,
            { borderColor: theme.border },
          ],
          { backgroundColor: theme.bg },
        ]}
      >
        <StatusBar
          style={isDark ? "light" : "dark"}
          backgroundColor={theme.bg}
        />
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.bg, flex: 1 },
              animation: Platform.OS === "web" ? "none" : "slide_from_right",
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ animation: "none" }}
            />
            <Stack.Screen
              name="Todos"
              component={TodosScreen}
              options={{ animation: "none" }}
            />
            <Stack.Screen
              name="Locked"
              component={LockedScreen}
              options={{ animation: "none" }}
            />
            <Stack.Screen
              name="Saved"
              component={SavedScreen}
              options={{ animation: "none" }}
            />
            <Stack.Screen name="CreateNote" component={CreateNoteScreen} />
            <Stack.Screen name="ViewNote" component={ViewNoteScreen} />
            <Stack.Screen name="SelectItems" component={SelectItems} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen name="Archive" component={ArchiveScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <ThemeProvider>
            <NotesProvider>
              <AppNavigator />
            </NotesProvider>
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  outerShell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  appFrame: {
    flex: 1,
    width: "100%",
  },
  webFrame: {
    maxWidth: 460,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: "hidden",
  },
});
