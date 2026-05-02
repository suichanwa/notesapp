import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useFonts } from "expo-font";
import { Animated, Easing, StatusBar } from 'react-native';
import HomeScreen from "./screens/HomeScreen";
import SelectItems from "./screens/SelectItems";
import ArchiveScreen from "./screens/ArchiveScreen";
import CalendarScreen from "./screens/CalendarScreen";
import SavedScreen from "./screens/SavedScreen";
import SettingsScreen from "./screens/SettingsScreen";
import TodosScreen from "./screens/TodosScreen";
import LockedScreen from "./screens/LockedScreen";
import { Color } from "./screens/styles/GlobalStyles";
import CreateNoteScreen from "./screens/CreateNoteScreen";
import ViewNoteScreen from "./screens/ViewNoteScreen";
import { ThemeProvider } from "./util/ThemeContext";
import { RootStackParamList } from "./types/app";

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenTransition = {
  gestureEnabled: true,
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.out(Easing.poly(4)),
        useNativeDriver: true,
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.out(Easing.poly(4)),
        useNativeDriver: true,
      },
    },
  },
  cardStyleInterpolator: ({ current, next, layouts }) => {
    return {
      cardStyle: {
        transform: [
          {
            translateX: current.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [layouts.screen.width, 0],
            }),
          },
          {
            scale: next
              ? next.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.95],
                })
              : 1,
          },
        ],
        opacity: current.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0.5, 1],
        }),
      },
      overlayStyle: {
        opacity: current.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 0.5],
        }),
      },
    };
  },
};

const App = () => {
  const [fontsLoaded, error] = useFonts({
    "Inter-SemiBold": require("./assets/fonts/Inter_SemiBold.ttf"),
    "PublicSans-Regular": require("./assets/fonts/PublicSans-Regular.ttf"),
    "PublicSans-Medium": require("./assets/fonts/PublicSans-Medium.ttf"),
    "PublicSans-SemiBold": require("./assets/fonts/PublicSans-SemiBold.ttf"),
  });

  if (!fontsLoaded && !error) {
    return null;
  }

  return (
    <>
      <StatusBar 
        barStyle="light-content"
        backgroundColor={Color.orangeDarkBg}
        translucent={true}
      />
      <NavigationContainer>
        <Stack.Navigator 
          screenOptions={{ 
            headerShown: false,
            ...screenTransition,
            contentStyle: {
              backgroundColor: Color.orangeDarkBg
            }
          }}
        >
          <Stack.Screen 
            name="HomeScreen" 
            component={HomeScreen}
          />
          <Stack.Screen 
            name="SelectItems" 
            component={SelectItems}
            options={{
              cardStyleInterpolator: ({ current, layouts }) => ({
                cardStyle: {
                  transform: [
                    {
                      translateY: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.height, 0],
                      }),
                    },
                  ],
                },
              }),
            }}
          />
          <Stack.Screen 
            name="ArchiveScreen" 
            component={ArchiveScreen} 
          />
          <Stack.Screen 
            name="CalendarScreen" 
            component={CalendarScreen}
          />
          <Stack.Screen 
            name="SavedScreen" 
            component={SavedScreen}
          />
          <Stack.Screen 
            name="SettingsScreen" 
            component={SettingsScreen}
          />
          <Stack.Screen 
            name="TodosScreen" 
            component={TodosScreen}
          />
          <Stack.Screen 
            name="LockedScreen" 
            component={LockedScreen}
          />
          <Stack.Screen 
            name="CreateNote" 
            component={CreateNoteScreen}
            options={{
              cardStyleInterpolator: ({ current, layouts }) => ({
                cardStyle: {
                  transform: [
                    {
                      translateY: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.height, 0],
                      }),
                    },
                  ],
                },
              }),
            }}
          />
          <Stack.Screen 
            name="ViewNote" 
            component={ViewNoteScreen}
            options={{
              cardStyleInterpolator: ({ current, layouts }) => ({
                cardStyle: {
                  transform: [
                    {
                      translateY: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.height, 0],
                      }),
                    },
                  ],
                },
              }),
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

export default App;
