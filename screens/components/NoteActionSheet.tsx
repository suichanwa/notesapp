import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Note } from "../../types/app";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";
import { useNotes } from "../../store";

interface NoteActionSheetProps {
  note: Note | null;
  onClose: () => void;
  onSelectMode?: (noteId: number) => void;
}

export const NoteActionSheet: React.FC<NoteActionSheetProps> = ({
  note,
  onClose,
  onSelectMode,
}) => {
  const { theme } = useTheme();
  const { toggleNoteField, deleteNotesByIds } = useNotes();

  if (!note) return null;

  const handleDelete = () => {
    const targetId = note.id;
    onClose();
    Alert.alert(
      "Delete Note",
      `Delete "${note.title}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteNotesByIds([targetId]),
        },
      ]
    );
  };

  const actions: {
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    onPress: () => void;
    active?: boolean;
    danger?: boolean;
  }[] = [
    {
      label: note.isPinned ? "Unpin Note" : "Pin to Top",
      icon: "push-pin",
      active: note.isPinned,
      onPress: () => {
        toggleNoteField(note.id, "isPinned");
        onClose();
      },
    },
    {
      label: note.isSaved ? "Remove from Saved" : "Save Note",
      icon: note.isSaved ? "bookmark" : "bookmark-border",
      active: note.isSaved,
      onPress: () => {
        toggleNoteField(note.id, "isSaved");
        onClose();
      },
    },
    {
      label: note.isLocked ? "Unlock Note" : "Move to Locked",
      icon: note.isLocked ? "lock-open" : "lock-outline",
      active: note.isLocked,
      onPress: () => {
        toggleNoteField(note.id, "isLocked");
        onClose();
      },
    },
    {
      label: note.isArchived ? "Unarchive Note" : "Archive Note",
      icon: note.isArchived ? "unarchive" : "archive",
      active: note.isArchived,
      onPress: () => {
        toggleNoteField(note.id, "isArchived");
        onClose();
      },
    },
    ...(onSelectMode
      ? [
          {
            label: "Select Multiple",
            icon: "check-box" as const,
            onPress: () => {
              const id = note.id;
              onClose();
              onSelectMode(id);
            },
          },
        ]
      : []),
    {
      label: "Delete Note",
      icon: "delete-outline",
      danger: true,
      onPress: handleDelete,
    },
  ];

  return (
    <Modal
      visible={Boolean(note)}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View
            style={[styles.handle, { backgroundColor: theme.textSecondary }]}
          />
          <Text
            style={[styles.title, { color: theme.textHeading }]}
            numberOfLines={1}
          >
            {note.title}
          </Text>

          <View style={styles.list}>
            {actions.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={[
                  styles.row,
                  {
                    backgroundColor: action.danger
                      ? theme.dangerSoft
                      : action.active
                      ? theme.accentSoft
                      : theme.surface,
                  },
                ]}
                onPress={action.onPress}
              >
                <MaterialIcons
                  name={action.icon}
                  size={20}
                  color={
                    action.danger
                      ? theme.danger
                      : action.active
                      ? theme.accent
                      : theme.textHeading
                  }
                />
                <Text
                  style={[
                    styles.rowText,
                    {
                      color: action.danger
                        ? theme.danger
                        : action.active
                        ? theme.accent
                        : theme.textHeading,
                    },
                  ]}
                >
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    opacity: 0.4,
    marginBottom: 12,
  },
  title: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: Border.br_xs,
  },
  rowText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
});
