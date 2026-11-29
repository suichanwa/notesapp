import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { FontFamily, FontSize, Border } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface EmptyNotesProps {
  icon?: keyof typeof MaterialIcons.glyphMap;
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyNotes: React.FC<EmptyNotesProps> = ({
  icon = "note-add",
  title = "No Notes Yet",
  subtitle = "Tap the + button to capture your first thought.",
  actionLabel,
  onAction,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <MaterialIcons name={icon} size={36} color={theme.accent} />
      </View>
      <Text style={[styles.title, { color: theme.textHeading }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        {subtitle}
      </Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: theme.accent }]}
          onPress={onAction}
          activeOpacity={0.85}
        >
          <Text style={[styles.ctaText, { color: theme.onAccent }]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 36,
    paddingBottom: 60,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 2,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    textAlign: "center",
    lineHeight: 22,
  },
  ctaButton: {
    marginTop: 22,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
  },
  ctaText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size,
  },
});
