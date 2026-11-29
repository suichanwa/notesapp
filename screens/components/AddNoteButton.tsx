import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../util/ThemeContext";

interface AddNoteButtonProps {
  onPress: () => void;
  hasTabBar?: boolean;
  iconName?: keyof typeof MaterialIcons.glyphMap;
}

export const AddNoteButton: React.FC<AddNoteButtonProps> = ({
  onPress,
  hasTabBar = true,
  iconName = "add",
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = hasTabBar ? Math.max(insets.bottom, 8) + 74 : Math.max(insets.bottom, 16) + 16;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: theme.accent,
          bottom: bottomOffset,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel="Create note"
    >
      <MaterialIcons name={iconName} size={28} color={theme.onAccent} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
});
