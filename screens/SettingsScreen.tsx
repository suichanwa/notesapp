import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { Header } from "./components/Header";
import {
  Border,
  CUSTOM_PALETTE_SWATCHES,
  FontFamily,
  FontSize,
  THEME_ACCENTS,
  hexToRgb,
} from "./styles/GlobalStyles";

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Settings">;
};

const APP_VERSION = "1.0.0";

const ThemedSwitch: React.FC<{
  value: boolean;
  onValueChange: (val: boolean) => void;
  activeColor: string;
  inactiveColor: string;
  knobColor: string;
}> = ({ value, onValueChange, activeColor, inactiveColor, knobColor }) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={() => onValueChange(!value)}
    accessibilityRole="switch"
    accessibilityState={{ checked: value }}
    style={[
      styles.switchTrack,
      { backgroundColor: value ? activeColor : inactiveColor },
    ]}
  >
    <View
      style={[
        styles.switchThumb,
        {
          backgroundColor: knobColor,
          alignSelf: value ? "flex-end" : "flex-start",
        },
      ]}
    />
  </TouchableOpacity>
);

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const {
    theme,
    isDark,
    setDarkMode,
    accentName,
    setAccentName,
    customAccentHex,
    setCustomAccentHex,
  } = useTheme();
  const {
    notes,
    settings,
    updateSettings,
    clearArchivedNotes,
    lockLockedSession,
  } = useNotes();

  const [aboutVisible, setAboutVisible] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [hexDraft, setHexDraft] = useState(customAccentHex);

  const archivedCount = notes.filter((n) => n.isArchived).length;
  const isHexDraftValid = Boolean(hexToRgb(hexDraft));

  const handleApplyCustomHex = () => {
    const clean = hexDraft.trim().startsWith("#")
      ? hexDraft.trim()
      : `#${hexDraft.trim()}`;
    if (!hexToRgb(clean)) {
      Alert.alert("Invalid Color", "Enter a 6-digit hex color like #6366F1.");
      return;
    }
    setCustomAccentHex(clean.toUpperCase());
    setHexDraft(clean.toUpperCase());
  };

  const handleSavePin = () => {
    if (!/^\d{4}$/.test(pinInput)) {
      Alert.alert("Invalid PIN", "Please enter exactly 4 digits.");
      return;
    }
    if (pinInput !== pinConfirm) {
      Alert.alert("PIN Mismatch", "Both PIN fields must match.");
      return;
    }
    updateSettings({ lockPin: pinInput });
    lockLockedSession();
    setPinInput("");
    setPinConfirm("");
    setPinModalVisible(false);
    Alert.alert("PIN Updated", "Your 4-digit PIN has been saved.");
  };

  const handleRemovePin = () => {
    Alert.alert(
      "Remove PIN",
      "Remove the 4-digit PIN? You will be prompted to create a new one next time you open Locked notes.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            updateSettings({ lockPin: null });
            lockLockedSession();
          },
        },
      ]
    );
  };

  const handleClearArchived = () => {
    if (archivedCount === 0) return;
    Alert.alert(
      "Clear Archive",
      `Permanently delete all ${archivedCount} archived ${
        archivedCount === 1 ? "note" : "notes"
      }?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: clearArchivedNotes,
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Header title="Settings" onBackPress={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Appearance & Color Palette */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          APPEARANCE & COLOR PALETTE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name={isDark ? "dark-mode" : "light-mode"}
                size={21}
                color={theme.accent}
              />
              <View>
                <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                  {isDark ? "Dark surface palette" : "Light surface palette"}
                </Text>
              </View>
            </View>
            <ThemedSwitch
              value={isDark}
              onValueChange={setDarkMode}
              activeColor={theme.accent}
              inactiveColor={theme.system}
              knobColor={theme.onAccent}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.paletteBlock}>
            <View style={styles.paletteHeaderRow}>
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Color Palette
              </Text>
              <Text
                style={[styles.activePaletteTag, { color: theme.accent }]}
              >
                {accentName === "custom"
                  ? `Custom ${customAccentHex}`
                  : accentName.charAt(0).toUpperCase() + accentName.slice(1)}
              </Text>
            </View>

            <View style={styles.accentGrid}>
              {THEME_ACCENTS.map((item) => {
                const active = accentName === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.accentItem,
                      {
                        backgroundColor: active
                          ? theme.accentSoft
                          : theme.system,
                        borderColor: active ? item.swatch : "transparent",
                      },
                    ]}
                    onPress={() => setAccentName(item.id)}
                  >
                    <View
                      style={[
                        styles.accentCircle,
                        { backgroundColor: item.swatch },
                      ]}
                    >
                      {active && (
                        <MaterialIcons name="check" size={14} color="#FFFFFF" />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.accentLabel,
                        { color: theme.textHeading },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          {/* Custom Accent Color Picker */}
          <View style={styles.paletteBlock}>
            <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
              Custom Palette Color
            </Text>
            <View style={styles.customSwatchRow}>
              {CUSTOM_PALETTE_SWATCHES.map((hex) => {
                const active =
                  accentName === "custom" &&
                  customAccentHex.toUpperCase() === hex.toUpperCase();
                return (
                  <TouchableOpacity
                    key={hex}
                    onPress={() => {
                      setCustomAccentHex(hex);
                      setHexDraft(hex);
                    }}
                    style={[
                      styles.customDot,
                      {
                        backgroundColor: hex,
                        borderColor: active ? theme.textHeading : "transparent",
                      },
                    ]}
                    accessibilityLabel={`Custom color ${hex}`}
                  >
                    {active && (
                      <MaterialIcons name="check" size={14} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.hexRow}>
              <View
                style={[
                  styles.hexPreview,
                  {
                    backgroundColor: isHexDraftValid
                      ? hexDraft.startsWith("#")
                        ? hexDraft
                        : `#${hexDraft}`
                      : theme.system,
                    borderColor: theme.border,
                  },
                ]}
              />
              <TextInput
                style={[
                  styles.hexInput,
                  {
                    backgroundColor: theme.system,
                    borderColor: theme.border,
                    color: theme.textHeading,
                  },
                ]}
                value={hexDraft}
                onChangeText={setHexDraft}
                placeholder="#6366F1"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="characters"
                maxLength={7}
                returnKeyType="done"
                onSubmitEditing={handleApplyCustomHex}
              />
              <TouchableOpacity
                style={[
                  styles.hexApplyBtn,
                  { backgroundColor: theme.accent },
                  !isHexDraftValid && styles.disabledRow,
                ]}
                disabled={!isHexDraftValid}
                onPress={handleApplyCustomHex}
              >
                <Text
                  style={[styles.hexApplyText, { color: theme.onAccent }]}
                >
                  Apply
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          PREFERENCES
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="grid-view"
                size={21}
                color={theme.textHeading}
              />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Default Layout
              </Text>
            </View>
            <View
              style={[styles.segmented, { backgroundColor: theme.system }]}
            >
              {(["grid", "list"] as const).map((mode) => {
                const active = settings.defaultViewMode === mode;
                return (
                  <TouchableOpacity
                    key={mode}
                    style={[
                      styles.segBtn,
                      active && { backgroundColor: theme.accent },
                    ]}
                    onPress={() => updateSettings({ defaultViewMode: mode })}
                  >
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: active ? theme.onAccent : theme.textSecondary,
                        },
                      ]}
                    >
                      {mode === "grid" ? "Grid" : "List"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="sort" size={21} color={theme.textHeading} />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Sort Notes By
              </Text>
            </View>
            <View
              style={[styles.segmented, { backgroundColor: theme.system }]}
            >
              {(
                [
                  { id: "updatedAt", label: "Edited" },
                  { id: "createdAt", label: "Created" },
                ] as const
              ).map((opt) => {
                const active = settings.sortBy === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.segBtn,
                      active && { backgroundColor: theme.accent },
                    ]}
                    onPress={() => updateSettings({ sortBy: opt.id })}
                  >
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: active ? theme.onAccent : theme.textSecondary,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="check-circle-outline"
                size={21}
                color={theme.textHeading}
              />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Hide Completed To-Dos
              </Text>
            </View>
            <ThemedSwitch
              value={settings.hideCompletedTodos}
              onValueChange={(val) =>
                updateSettings({ hideCompletedTodos: val })
              }
              activeColor={theme.accent}
              inactiveColor={theme.system}
              knobColor={theme.onAccent}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="notifications-none"
                size={21}
                color={theme.textHeading}
              />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Manage Notifications
              </Text>
            </View>
            <ThemedSwitch
              value={settings.notificationsEnabled}
              onValueChange={(val) =>
                updateSettings({ notificationsEnabled: val })
              }
              activeColor={theme.accent}
              inactiveColor={theme.system}
              knobColor={theme.onAccent}
            />
          </View>
        </View>

        {/* Privacy */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          PRIVACY & STORAGE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            style={styles.row}
            onPress={() => setPinModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="lock-outline"
                size={21}
                color={theme.textHeading}
              />
              <View>
                <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                  {settings.lockPin ? "Change Vault PIN" : "Set Vault PIN"}
                </Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                  {settings.lockPin
                    ? "4-digit PIN is active"
                    : "Protect your Locked notes"}
                </Text>
              </View>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color={theme.textSecondary}
            />
          </TouchableOpacity>

          {settings.lockPin && (
            <>
              <View
                style={[styles.divider, { backgroundColor: theme.divider }]}
              />
              <TouchableOpacity style={styles.row} onPress={handleRemovePin}>
                <View style={styles.rowLeft}>
                  <MaterialIcons
                    name="no-encryption"
                    size={21}
                    color={theme.danger}
                  />
                  <Text style={[styles.rowTitle, { color: theme.danger }]}>
                    Remove Vault PIN
                  </Text>
                </View>
              </TouchableOpacity>
            </>
          )}

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <TouchableOpacity
            style={[styles.row, archivedCount === 0 && styles.disabledRow]}
            disabled={archivedCount === 0}
            onPress={handleClearArchived}
          >
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="delete-sweep"
                size={21}
                color={archivedCount > 0 ? theme.danger : theme.textSecondary}
              />
              <Text
                style={[
                  styles.rowTitle,
                  {
                    color:
                      archivedCount > 0 ? theme.danger : theme.textSecondary,
                  },
                ]}
              >
                Clear Archived Notes ({archivedCount})
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* About */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          ABOUT
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            style={styles.row}
            onPress={() => setAboutVisible(true)}
          >
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="info-outline"
                size={21}
                color={theme.textHeading}
              />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                About Notes
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color={theme.textSecondary}
            />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="verified"
                size={21}
                color={theme.textSecondary}
              />
              <Text style={[styles.rowTitle, { color: theme.textHeading }]}>
                Version Number
              </Text>
            </View>
            <Text style={[styles.versionValue, { color: theme.textSecondary }]}>
              v{APP_VERSION}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* PIN Setup Modal */}
      <Modal
        visible={pinModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPinModalVisible(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setPinModalVisible(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: theme.textHeading }]}>
              {settings.lockPin ? "Change 4-Digit PIN" : "Set 4-Digit PIN"}
            </Text>
            <TextInput
              style={[
                styles.pinInput,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.textHeading,
                },
              ]}
              placeholder="Enter 4-digit PIN"
              placeholderTextColor={theme.textSecondary}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={pinInput}
              onChangeText={setPinInput}
            />
            <TextInput
              style={[
                styles.pinInput,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.textHeading,
                },
              ]}
              placeholder="Confirm 4-digit PIN"
              placeholderTextColor={theme.textSecondary}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={pinConfirm}
              onChangeText={setPinConfirm}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.system }]}
                onPress={() => {
                  setPinInput("");
                  setPinConfirm("");
                  setPinModalVisible(false);
                }}
              >
                <Text
                  style={[styles.modalBtnText, { color: theme.textHeading }]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.accent }]}
                onPress={handleSavePin}
              >
                <Text style={[styles.modalBtnText, { color: theme.onAccent }]}>
                  Save PIN
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* About Modal */}
      <Modal
        visible={aboutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAboutVisible(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setAboutVisible(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: theme.textHeading }]}>
              Notes App
            </Text>
            <Text style={[styles.aboutBody, { color: theme.textSecondary }]}>
              A fast, offline-first notes and to-do workspace featuring rich
              formatting, voice dictation, photos &amp; sketches, Markdown &amp;
              table import, calendar organization, PIN-protected vault, and
              customizable color palettes in dark and light modes.
            </Text>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: theme.accent }]}
              onPress={() => setAboutVisible(false)}
            >
              <Text style={[styles.modalBtnText, { color: theme.onAccent }]}>
                Close
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 42,
  },
  sectionLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  disabledRow: {
    opacity: 0.45,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  rowTitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
  rowSub: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: 14,
  },
  paletteBlock: {
    padding: 14,
    gap: 12,
  },
  paletteHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activePaletteTag: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  accentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
  },
  accentItem: {
    width: "23.5%",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: Border.br_3xs,
    borderWidth: 1.5,
    gap: 6,
  },
  accentCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  accentLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
  },
  customSwatchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  customDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  hexRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hexPreview: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
  },
  hexInput: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontFamily: FontFamily.screenHeader,
    fontSize: 13,
    letterSpacing: 0.8,
  },
  hexApplyBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  hexApplyText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 13,
  },
  segmented: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
  },
  segBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  segText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  versionValue: {
    fontFamily: FontFamily.captions,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  modalTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
    marginBottom: 14,
  },
  pinInput: {
    borderWidth: 1,
    borderRadius: Border.br_3xs,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FontFamily.screenHeader,
    fontSize: 18,
    letterSpacing: 6,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Border.br_xs,
    alignItems: "center",
  },
  modalBtnText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.body_size,
  },
  aboutBody: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size - 1,
    lineHeight: 22,
    marginBottom: 18,
  },
  switchTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: "center",
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
