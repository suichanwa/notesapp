import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { NoteFilter, SortBy } from "../../types/app";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface FilterSortModalProps {
  visible: boolean;
  onClose: () => void;
  sortBy: SortBy;
  onChangeSort: (sort: SortBy) => void;
  filter: NoteFilter;
  onChangeFilter: (filter: NoteFilter) => void;
  showFilterSection?: boolean;
}

const SORT_OPTIONS: {
  id: SortBy;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { id: "updatedAt", label: "Time edited", icon: "update" },
  { id: "createdAt", label: "Time created", icon: "schedule" },
];

const FILTER_OPTIONS: {
  id: NoteFilter;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { id: "all", label: "All Notes", icon: "notes" },
  { id: "pinned", label: "Pinned", icon: "push-pin" },
  { id: "saved", label: "Saved", icon: "bookmark" },
  { id: "checklist", label: "With Checklists", icon: "checklist" },
];

export const FilterSortModal: React.FC<FilterSortModalProps> = ({
  visible,
  onClose,
  sortBy,
  onChangeSort,
  filter,
  onChangeFilter,
  showFilterSection = true,
}) => {
  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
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
          <View style={styles.headerRow}>
            <Text style={[styles.sheetTitle, { color: theme.textHeading }]}>
              Sort & Filter
            </Text>
            {(filter !== "all" || sortBy !== "updatedAt") && (
              <TouchableOpacity
                onPress={() => {
                  onChangeSort("updatedAt");
                  onChangeFilter("all");
                }}
              >
                <Text style={[styles.resetText, { color: theme.accent }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            SORT BY
          </Text>
          <View style={styles.optionGroup}>
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: active
                        ? theme.accentSoft
                        : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                  onPress={() => onChangeSort(opt.id)}
                >
                  <MaterialIcons
                    name={opt.icon}
                    size={20}
                    color={active ? theme.accent : theme.textHeading}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? theme.accent : theme.textHeading },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active && (
                    <MaterialIcons
                      name="check"
                      size={20}
                      color={theme.accent}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {showFilterSection && (
            <>
              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}
              >
                FILTER
              </Text>
              <View style={styles.chipGrid}>
                {FILTER_OPTIONS.map((opt) => {
                  const active = filter === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? theme.accent
                            : theme.surface,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                      onPress={() => onChangeFilter(opt.id)}
                    >
                      <MaterialIcons
                        name={opt.icon}
                        size={16}
                        color={active ? theme.onAccent : theme.textHeading}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: active ? theme.onAccent : theme.textHeading,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: theme.accent }]}
            onPress={onClose}
          >
            <Text style={[styles.doneText, { color: theme.onAccent }]}>Done</Text>
          </TouchableOpacity>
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    opacity: 0.4,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
  },
  resetText: {
    fontFamily: FontFamily.captions,
    fontSize: 14,
  },
  sectionLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 6,
  },
  optionGroup: {
    gap: 8,
    marginBottom: 14,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
    borderWidth: 1,
  },
  optionText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
  },
  doneBtn: {
    paddingVertical: 13,
    borderRadius: Border.br_xs,
    alignItems: "center",
  },
  doneText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size + 1,
  },
});
