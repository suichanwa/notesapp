import * as Font from "expo-font";

export function loadWebFonts(): void {
  Font.loadAsync({
    "PublicSans-Regular": require("../assets/fonts/PublicSans-Regular.ttf"),
    "PublicSans-Medium": require("../assets/fonts/PublicSans-Medium.ttf"),
    "PublicSans-SemiBold": require("../assets/fonts/PublicSans-SemiBold.ttf"),
    "PublicSans-Bold": require("../assets/fonts/PublicSans-Bold.ttf"),
    "PublicSans-Italic": require("../assets/fonts/PublicSans-Italic.ttf"),
    "PublicSans-BoldItalic": require("../assets/fonts/PublicSans-BoldItalic.ttf"),
    "Inter-SemiBold": require("../assets/fonts/Inter_SemiBold.ttf"),
  }).catch(() => {});
}
