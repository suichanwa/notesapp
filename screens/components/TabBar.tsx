import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

export type PrimaryTab = "Home" | "Todos" | "Locked" | "Saved";

interface TabBarProps {
  activeTab: PrimaryTab;
  onSelectTab: (tab: PrimaryTab) => void;
}

const TABS: {
  key: PrimaryTab;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  activeIcon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  {
    key: "Home",
    label: "Notes",
    icon: "description",
    activeIcon: "description",
  },
  {
    key: "Todos",
    label: "To-Dos",
    icon: "check-circle-outline",
    activeIcon: "check-circle",
  },
  {
    key: "Locked",
    label: "Locked",
    icon: "lock-outline",
    activeIcon: "lock",
  },
  {
    key: "Saved",
    label: "Saved",
    icon: "bookmark-border",
    activeIcon: "bookmark",
  },
];

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onSelectTab }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.bg,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tabItem}
            onPress={() => onSelectTab(tab.key)}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View
              style={[
                styles.iconPill,
                isActive && { backgroundColor: theme.accentSoft },
              ]}
            >
              <MaterialIcons
                name={isActive ? tab.activeIcon : tab.icon}
                size={22}
                color={isActive ? theme.accent : theme.textSecondary}
              />
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? theme.accent : theme.textSecondary,
                  fontFamily: isActive
                    ? FontFamily.screenHeader
                    : FontFamily.captions,
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  iconPill: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 16,
  },
  label: {
    fontSize: FontSize.captions_size + 1,
  },
});
