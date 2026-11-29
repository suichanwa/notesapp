import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontFamily, FontSize } from "../../styles/GlobalStyles";
import { useTheme } from "../../../util/ThemeContext";

interface SelectHeaderProps {
  selectedCount: number;
  totalCount: number;
  onCancel: () => void;
  onToggleSelectAll: () => void;
}

export const SelectHeader: React.FC<SelectHeaderProps> = ({
  selectedCount,
  totalCount,
  onCancel,
  onToggleSelectAll,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const allSelected = totalCount > 0 && selectedCount === totalCount;

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 8) + 4,
          backgroundColor: theme.bg,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onCancel}
        style={styles.cancelBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MaterialIcons name="close" size={24} color={theme.textHeading} />
      </TouchableOpacity>

      <Text style={[styles.title, { color: theme.textHeading }]}>
        {selectedCount > 0 ? `${selectedCount} Selected` : "Select Notes"}
      </Text>

      <TouchableOpacity
        onPress={onToggleSelectAll}
        style={styles.selectAllBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.selectAllText, { color: theme.accent }]}>
          {allSelected ? "Clear" : "Select All"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  cancelBtn: {
    width: 76,
    height: 36,
    justifyContent: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
  },
  selectAllBtn: {
    width: 76,
    height: 36,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  selectAllText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 14,
  },
});
