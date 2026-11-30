import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Border,
  FontFamily,
  FontSize,
  THEME_ACCENTS,
} from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";
import { useNotes } from "../../store";

interface MenuProps {
  visible: boolean;
  onClose: () => void;
  onEdit?: () => void;
  onToggleView?: () => void;
  onCalendarView: () => void;
  onArchived: () => void;
  onSettings: () => void;
  showEdit?: boolean;
  showViewToggle?: boolean;
}

export const Menu: React.FC<MenuProps> = ({
  visible,
  onClose,
  onEdit,
  onToggleView,
  onCalendarView,
  onArchived,
  onSettings,
  showEdit = true,
  showViewToggle = true,
}) => {
  const { theme, isDark, toggleTheme, accentName, setAccentName } = useTheme();
  const { viewMode, notes } = useNotes();
  const insets = useSafeAreaInsets();
  const [themeExpanded, setThemeExpanded] = useState(false);

  const archivedCount = notes.filter((n) => n.isArchived).length;

  const handleClose = () => {
    setThemeExpanded(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
        onPress={handleClose}
      >
        <View style={styles.frameAlign}>
          <Pressable
            style={[
              styles.menuCard,
              {
                marginTop: Math.max(insets.top, 8) + 52,
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
          {showEdit && onEdit && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                handleClose();
                onEdit();
              }}
            >
              <MaterialIcons
                name="check-box"
                size={20}
                color={theme.textHeading}
              />
              <Text style={[styles.menuText, { color: theme.textHeading }]}>
                Select Notes
              </Text>
            </TouchableOpacity>
          )}

          {showViewToggle && onToggleView && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                handleClose();
                onToggleView();
              }}
            >
              <MaterialIcons
                name={viewMode === "grid" ? "view-agenda" : "grid-view"}
                size={20}
                color={theme.textHeading}
              />
              <Text style={[styles.menuText, { color: theme.textHeading }]}>
                {viewMode === "grid" ? "List View" : "Grid View"}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              handleClose();
              onCalendarView();
            }}
          >
            <MaterialIcons
              name="calendar-today"
              size={20}
              color={theme.textHeading}
            />
            <Text style={[styles.menuText, { color: theme.textHeading }]}>
              Calendar View
            </Text>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setThemeExpanded((prev) => !prev)}
          >
            <MaterialIcons name="palette" size={20} color={theme.accent} />
            <Text style={[styles.menuText, { color: theme.textHeading }]}>
              Theme
            </Text>
            <MaterialIcons
              name={themeExpanded ? "expand-less" : "expand-more"}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>

          {themeExpanded && (
            <View
              style={[
                styles.themePanel,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.swatchRow}>
                {THEME_ACCENTS.map((item) => {
                  const active = accentName === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => setAccentName(item.id)}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: item.swatch,
                          borderColor: active
                            ? theme.textHeading
                            : "transparent",
                        },
                      ]}
                      accessibilityLabel={`${item.label} theme`}
                    >
                      {active && (
                        <MaterialIcons name="check" size={14} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TouchableOpacity
                style={[styles.modeToggle, { backgroundColor: theme.system }]}
                onPress={toggleTheme}
              >
                <MaterialIcons
                  name={isDark ? "light-mode" : "dark-mode"}
                  size={16}
                  color={theme.textHeading}
                />
                <Text
                  style={[styles.modeToggleText, { color: theme.textHeading }]}
                >
                  {isDark ? "Switch to Light" : "Switch to Dark"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              handleClose();
              onArchived();
            }}
          >
            <MaterialIcons
              name="inventory-2"
              size={20}
              color={theme.textHeading}
            />
            <Text style={[styles.menuText, { color: theme.textHeading }]}>
              Archived
            </Text>
            {archivedCount > 0 && (
              <View
                style={[styles.badge, { backgroundColor: theme.accentSoft }]}
              >
                <Text style={[styles.badgeText, { color: theme.accent }]}>
                  {archivedCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              handleClose();
              onSettings();
            }}
          >
            <MaterialIcons
              name="settings"
              size={20}
              color={theme.textHeading}
            />
            <Text style={[styles.menuText, { color: theme.textHeading }]}>
              Settings
            </Text>
          </TouchableOpacity>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
  },
  frameAlign: {
    width: "100%",
    maxWidth: 460,
    alignItems: "flex-start",
    paddingHorizontal: 14,
  },
  menuCard: {
    width: 248,
    borderRadius: Border.br_xs + 2,
    borderWidth: 1,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  menuText: {
    flex: 1,
    fontFamily: FontFamily.menu,
    fontSize: FontSize.menu_size - 1,
  },
  divider: {
    height: 1,
    marginVertical: 4,
    marginHorizontal: 12,
  },
  themePanel: {
    marginHorizontal: 10,
    marginBottom: 6,
    padding: 10,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
    gap: 10,
  },
  swatchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 10,
    alignItems: "center",
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  modeToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modeToggleText: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
});
