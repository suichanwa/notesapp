import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Note, RootStackParamList } from "../types/app";
import { useTheme } from "../util/ThemeContext";
import { useNotes } from "../store";
import { sortAndFilterNotes } from "../util/noteUtils";
import { Header } from "./components/Header";
import { Menu } from "./components/Menu";
import { SearchSection } from "./components/SearchSection";
import { NoteList } from "./components/NoteList";
import { EmptyNotes } from "./components/EmptyNotes";
import { AddNoteButton } from "./components/AddNoteButton";
import { TabBar, PrimaryTab } from "./components/TabBar";
import { NoteActionSheet } from "./components/NoteActionSheet";
import { FontFamily, FontSize } from "./styles/GlobalStyles";

type LockedScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Locked">;
};

const KEYPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["clear", "0", "back"],
];

export default function LockedScreen({ navigation }: LockedScreenProps) {
  const { theme } = useTheme();
  const {
    notes,
    settings,
    viewMode,
    toggleViewMode,
    toggleNoteField,
    updateSettings,
    isLockedUnlocked,
    unlockLockedSession,
    lockLockedSession,
  } = useNotes();

  const [menuVisible, setMenuVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionNote, setActionNote] = useState<Note | null>(null);

  // PIN flow states
  const [pinEntry, setPinEntry] = useState("");
  const [setupFirstPin, setSetupFirstPin] = useState<string | null>(null);
  const [pinError, setPinError] = useState("");

  const hasPin = Boolean(settings.lockPin);

  const lockedNotes = useMemo(
    () =>
      sortAndFilterNotes(notes, {
        sortBy: settings.sortBy,
        onlyLocked: true,
        searchQuery,
      }),
    [notes, settings.sortBy, searchQuery]
  );

  const handleSelectTab = (tab: PrimaryTab) => {
    if (tab !== "Locked") {
      navigation.navigate(tab);
    }
  };

  const handleKeyPress = (key: string) => {
    setPinError("");
    if (key === "clear") {
      setPinEntry("");
      return;
    }
    if (key === "back") {
      setPinEntry((prev) => prev.slice(0, -1));
      return;
    }
    if (pinEntry.length >= 4) return;

    const next = pinEntry + key;
    setPinEntry(next);

    if (next.length === 4) {
      if (!hasPin) {
        if (!setupFirstPin) {
          setSetupFirstPin(next);
          setPinEntry("");
        } else if (setupFirstPin === next) {
          updateSettings({ lockPin: next });
          setSetupFirstPin(null);
          setPinEntry("");
          unlockLockedSession();
        } else {
          setPinError("PINs did not match. Try again.");
          setSetupFirstPin(null);
          setPinEntry("");
        }
      } else {
        if (next === settings.lockPin) {
          setPinEntry("");
          unlockLockedSession();
        } else {
          setPinError("Incorrect PIN. Try again.");
          setPinEntry("");
        }
      }
    }
  };

  const renderPinGate = () => {
    const title = !hasPin
      ? setupFirstPin
        ? "Confirm Your PIN"
        : "Create a 4-Digit PIN"
      : "Enter PIN to Unlock";

    const subtitle = !hasPin
      ? setupFirstPin
        ? "Re-enter the 4-digit PIN to protect your private notes."
        : "Protect private notes with a 4-digit passcode."
      : `${lockedNotes.length} locked ${
          lockedNotes.length === 1 ? "note" : "notes"
        } protected`;

    return (
      <View style={styles.gateContainer}>
        <View
          style={[
            styles.lockCircle,
            { backgroundColor: theme.accentSoft, borderColor: theme.accent },
          ]}
        >
          <MaterialIcons name="lock" size={32} color={theme.accent} />
        </View>

        <Text style={[styles.gateTitle, { color: theme.textHeading }]}>
          {title}
        </Text>
        <Text style={[styles.gateSubtitle, { color: theme.textSecondary }]}>
          {subtitle}
        </Text>

        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pinEntry.length;
            return (
              <View
                key={i}
                style={[
                  styles.pinDot,
                  {
                    borderColor: pinError
                      ? theme.danger
                      : filled
                      ? theme.accent
                      : theme.textSecondary,
                    backgroundColor: filled ? theme.accent : "transparent",
                  },
                ]}
              />
            );
          })}
        </View>

        <Text style={[styles.errorText, { color: theme.danger }]}>
          {pinError || " "}
        </Text>

        <View style={styles.keypad}>
          {KEYPAD_ROWS.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.keypadRow}>
              {row.map((key) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.keyBtn,
                    {
                      backgroundColor:
                        key === "clear" || key === "back"
                          ? "transparent"
                          : theme.surface,
                      borderColor:
                        key === "clear" || key === "back"
                          ? "transparent"
                          : theme.border,
                    },
                  ]}
                  onPress={() => handleKeyPress(key)}
                  activeOpacity={0.7}
                >
                  {key === "back" ? (
                    <MaterialIcons
                      name="backspace"
                      size={22}
                      color={theme.textHeading}
                    />
                  ) : key === "clear" ? (
                    <Text
                      style={[
                        styles.clearText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Clear
                    </Text>
                  ) : (
                    <Text
                      style={[styles.keyText, { color: theme.textHeading }]}
                    >
                      {key}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Header
        title="Locked"
        onMenuPress={() => setMenuVisible(true)}
        onSearchPress={
          isLockedUnlocked
            ? () => {
                setSearchVisible((prev) => {
                  if (prev) setSearchQuery("");
                  return !prev;
                });
              }
            : undefined
        }
        rightAction={
          isLockedUnlocked ? (
            <TouchableOpacity
              style={styles.lockNowBtn}
              onPress={() => {
                setSearchVisible(false);
                setSearchQuery("");
                lockLockedSession();
              }}
              accessibilityLabel="Lock vault now"
            >
              <MaterialIcons
                name="lock-outline"
                size={21}
                color={theme.accent}
              />
            </TouchableOpacity>
          ) : undefined
        }
      />

      {isLockedUnlocked ? (
        <>
          <SearchSection
            visible={searchVisible}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onClose={() => {
              setSearchQuery("");
              setSearchVisible(false);
            }}
            placeholder="Search locked notes..."
          />

          <View style={styles.listWrap}>
            <NoteList
              notes={lockedNotes}
              viewMode={viewMode}
              onNotePress={(note) =>
                navigation.navigate("ViewNote", { noteId: note.id })
              }
              onToggleSave={(note) => toggleNoteField(note.id, "isSaved")}
              onMorePress={(note) => setActionNote(note)}
              bottomPadding={140}
              ListEmptyComponent={
                <EmptyNotes
                  icon="lock-open"
                  title="No Locked Notes"
                  subtitle="Create a private note here or lock any existing note from its options menu."
                  actionLabel="New Locked Note"
                  onAction={() =>
                    navigation.navigate("CreateNote", { locked: true })
                  }
                />
              }
            />
          </View>

          <AddNoteButton
            onPress={() => navigation.navigate("CreateNote", { locked: true })}
          />
        </>
      ) : (
        renderPinGate()
      )}

      <TabBar activeTab="Locked" onSelectTab={handleSelectTab} />

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        showEdit={false}
        showViewToggle={isLockedUnlocked}
        onToggleView={toggleViewMode}
        onCalendarView={() => navigation.navigate("Calendar")}
        onArchived={() => navigation.navigate("Archive")}
        onSettings={() => navigation.navigate("Settings")}
      />

      <NoteActionSheet
        note={actionNote}
        onClose={() => setActionNote(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrap: {
    flex: 1,
  },
  lockNowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  gateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingBottom: 20,
  },
  lockCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  gateTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 3,
    marginBottom: 6,
  },
  gateSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.size_smi + 1,
    textAlign: "center",
    marginBottom: 22,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 18,
    marginBottom: 10,
  },
  pinDot: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 2,
  },
  errorText: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
    height: 20,
    marginBottom: 12,
  },
  keypad: {
    width: "100%",
    maxWidth: 276,
    gap: 12,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  keyBtn: {
    width: 76,
    height: 62,
    borderRadius: 31,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 24,
  },
  clearText: {
    fontFamily: FontFamily.captions,
    fontSize: 14,
  },
});
