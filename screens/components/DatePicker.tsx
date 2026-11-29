import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface DatePickerProps {
  selectedDate: Date;
  onPress: () => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  selectedDate,
  onPress,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
      onPress={onPress}
    >
      <MaterialIcons
        name="calendar-today"
        size={16}
        color={theme.accent}
      />
      <Text style={[styles.text, { color: theme.textHeading }]}>
        {selectedDate.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
  },
  text: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.size_smi + 1,
  },
});
