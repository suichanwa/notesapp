import React, { useEffect, useMemo } from "react";
import { View, ActivityIndicator, StyleSheet, Platform } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useFonts } from "expo-font";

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
  const { theme, isDark, isThemeReady } = useTheme();

  const [fontsLoaded] = useFonts({
    "PublicSans-Regular": require("./assets/fonts/PublicSans-Regular.ttf"),
    "PublicSans-Medium": require("./assets/fonts/PublicSans-Medium.ttf"),
    "PublicSans-SemiBold": require("./assets/fonts/PublicSans-SemiBold.ttf"),
    "PublicSans-Bold": require("./assets/fonts/PublicSans-Bold.ttf"),
    "PublicSans-Italic": require("./assets/fonts/PublicSans-Italic.ttf"),
    "PublicSans-BoldItalic": require("./assets/fonts/PublicSans-BoldItalic.ttf"),
    "Inter-SemiBold": require("./assets/fonts/Inter_SemiBold.ttf"),
  });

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

  if (!fontsLoaded || !isThemeReady) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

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
        <ThemeProvider>
          <NotesProvider>
            <AppNavigator />
          </NotesProvider>
        </ThemeProvider>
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
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
