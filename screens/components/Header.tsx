import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface HeaderProps {
  title: string;
  onMenuPress?: () => void;
  onBackPress?: () => void;
  onSearchPress?: () => void;
  onFilterPress?: () => void;
  hasActiveFilter?: boolean;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onMenuPress,
  onBackPress,
  onSearchPress,
  onFilterPress,
  hasActiveFilter = false,
  rightAction,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 8) + 4,
          backgroundColor: theme.bg,
        },
      ]}
    >
      <View style={styles.sideSlot}>
        {onBackPress ? (
          <TouchableOpacity
            onPress={onBackPress}
            style={styles.iconButton}
            accessibilityLabel="Back"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons
              name="arrow-back"
              size={24}
              color={theme.textHeading}
            />
          </TouchableOpacity>
        ) : onMenuPress ? (
          <TouchableOpacity
            onPress={onMenuPress}
            style={styles.iconButton}
            accessibilityLabel="Open menu"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="menu" size={24} color={theme.textHeading} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.titleContainer}>
        <Text
          style={[styles.title, { color: theme.textHeading }]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>

      <View style={[styles.sideSlot, styles.rightSlot]}>
        {rightAction}
        {onSearchPress && (
          <TouchableOpacity
            onPress={onSearchPress}
            style={styles.iconButton}
            accessibilityLabel="Search"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="search" size={23} color={theme.textHeading} />
          </TouchableOpacity>
        )}
        {onFilterPress && (
          <TouchableOpacity
            onPress={onFilterPress}
            style={styles.iconButton}
            accessibilityLabel="Filter and sort"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons
              name="tune"
              size={23}
              color={hasActiveFilter ? theme.accent : theme.textHeading}
            />
            {hasActiveFilter && (
              <View
                style={[styles.filterDot, { backgroundColor: theme.accent }]}
              />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  sideSlot: {
    width: 84,
    flexDirection: "row",
    alignItems: "center",
  },
  rightSlot: {
    justifyContent: "flex-end",
    gap: 4,
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 2,
    letterSpacing: -0.2,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  filterDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
