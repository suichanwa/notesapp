import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { FontFamily, FontSize, Border } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onClose: () => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  onClose,
  placeholder = "Search notes...",
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <MaterialIcons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.input, { color: theme.textHeading }]}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoFocus
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => onSearchChange("")}
            style={styles.clearBtn}
            accessibilityLabel="Clear search"
          >
            <MaterialIcons
              name="cancel"
              size={18}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeBtn}
          accessibilityLabel="Close search"
        >
          <MaterialIcons name="close" size={20} color={theme.textHeading} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Border.br_xs,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
  },
  closeBtn: {
    padding: 4,
  },
});
