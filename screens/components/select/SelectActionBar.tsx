import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontFamily, FontSize } from "../../styles/GlobalStyles";
import { useTheme } from "../../../util/ThemeContext";

interface SelectActionBarProps {
  disabled: boolean;
  allPinned: boolean;
  allLocked: boolean;
  allSaved: boolean;
  onPin: () => void;
  onLock: () => void;
  onSave: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

export const SelectActionBar: React.FC<SelectActionBarProps> = ({
  disabled,
  allPinned,
  allLocked,
  allSaved,
  onPin,
  onLock,
  onSave,
  onArchive,
  onDelete,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const items: {
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    onPress: () => void;
    active?: boolean;
    danger?: boolean;
  }[] = [
    {
      label: allPinned ? "Unpin" : "Pin",
      icon: "push-pin",
      active: allPinned,
      onPress: onPin,
    },
    {
      label: allLocked ? "Unlock" : "Lock",
      icon: allLocked ? "lock-open" : "lock-outline",
      active: allLocked,
      onPress: onLock,
    },
    {
      label: allSaved ? "Unsave" : "Save",
      icon: allSaved ? "bookmark" : "bookmark-border",
      active: allSaved,
      onPress: onSave,
    },
    {
      label: "Archive",
      icon: "inventory-2",
      onPress: onArchive,
    },
    {
      label: "Delete",
      icon: "delete-outline",
      danger: true,
      onPress: onDelete,
    },
  ];

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.surfaceElevated,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {items.map((item) => {
        const tint = disabled
          ? theme.textSecondary
          : item.danger
          ? theme.danger
          : item.active
          ? theme.accent
          : theme.textHeading;

        return (
          <TouchableOpacity
            key={item.label}
            style={[styles.actionBtn, disabled && styles.disabledBtn]}
            disabled={disabled}
            onPress={item.onPress}
            activeOpacity={0.75}
          >
            <MaterialIcons name={item.icon} size={22} color={tint} />
            <Text style={[styles.label, { color: tint }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  disabledBtn: {
    opacity: 0.4,
  },
  label: {
    fontFamily: FontFamily.captions,
    fontSize: FontSize.captions_size,
  },
});
