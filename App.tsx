import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useFonts } from "expo-font";
import HomeScreen from "./screens/HomeScreen";
import SelectItems from "./screens/SelectItems";
import ArchiveScreen from "./screens/ArchiveScreen";
import CalendarScreen from "./screens/CalendarScreen";
import SavedScreen from "./screens/SavedScreen";

const Stack = createNativeStackNavigator();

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
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="SelectItems" component={SelectItems} />
        <Stack.Screen name="ArchiveScreen" component={ArchiveScreen} />
        <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
        <Stack.Screen name="SavedScreen" component={SavedScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;