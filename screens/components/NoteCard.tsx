import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextStyle,
  Image,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Note, ViewMode } from "../../types/app";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";
import {
  formatRelativeTime,
  getChecklistStats,
  parseContentLines,
  resolveNoteCardBackground,
} from "../../util/noteUtils";
import { segmentTextWithSpans } from "../../util/richText";
import { DrawingPreview } from "./DrawingPreview";

interface NoteCardProps {
  note: Note;
  viewMode: ViewMode;
  isSelectMode?: boolean;
  isSelected?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  onToggleSave?: () => void;
  onMorePress?: () => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  viewMode,
  isSelectMode = false,
  isSelected = false,
  onPress,
  onLongPress,
  onToggleSave,
  onMorePress,
}) => {
  const { theme, isDark } = useTheme();

  const cardBg = resolveNoteCardBackground(
    note.format?.cardColor,
    isDark,
    theme.surface
  );
  const parsedLines = parseContentLines(note.content).slice(
    0,
    viewMode === "grid" ? 5 : 4
  );
  const checklistStats = getChecklistStats(note.content);

  const baseTextStyle: TextStyle = {
    color: note.format?.textColor || theme.textSecondary,
    fontFamily:
      note.format?.bold && note.format?.italic
        ? FontFamily.bodyBoldItalic
        : note.format?.bold
        ? FontFamily.bodyBold
        : note.format?.italic
        ? FontFamily.bodyItalic
        : FontFamily.body,
    textAlign: note.format?.textAlign || "left",
    textDecorationLine:
      note.format?.underline && note.format?.strikethrough
        ? "underline line-through"
        : note.format?.underline
        ? "underline"
        : note.format?.strikethrough
        ? "line-through"
        : "none",
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        viewMode === "grid" ? styles.gridCard : styles.listCard,
        {
          backgroundColor: cardBg,
          borderColor: isSelected ? theme.accent : theme.border,
          borderWidth: isSelected ? 1.5 : 1,
        },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={260}
      activeOpacity={0.82}
    >
      <View style={styles.topRow}>
        <Text
          style={[styles.title, { color: theme.textHeading }]}
          numberOfLines={1}
        >
          {note.title}
        </Text>

        {isSelectMode ? (
          <View
            style={[
              styles.selectCircle,
              {
                borderColor: isSelected ? theme.accent : theme.textSecondary,
                backgroundColor: isSelected ? theme.accent : "transparent",
              },
            ]}
          >
            {isSelected && (
              <MaterialIcons name="check" size={14} color={theme.onAccent} />
            )}
          </View>
        ) : (
          <View style={styles.actionsRow}>
            {note.isPinned && (
              <MaterialIcons
                name="push-pin"
                size={15}
                color={theme.accent}
                style={styles.statusIcon}
              />
            )}
            {note.isLocked && (
              <MaterialIcons
                name="lock"
                size={14}
                color={theme.textSecondary}
                style={styles.statusIcon}
              />
            )}
            {onToggleSave && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onToggleSave();
                }}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                accessibilityLabel={
                  note.isSaved ? "Remove bookmark" : "Bookmark note"
                }
              >
                <MaterialIcons
                  name={note.isSaved ? "bookmark" : "bookmark-border"}
                  size={18}
                  color={note.isSaved ? theme.accent : theme.textSecondary}
                />
              </TouchableOpacity>
            )}
            {onMorePress && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onMorePress();
                }}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                accessibilityLabel="Note options"
              >
                <MaterialIcons
                  name="more-vert"
                  size={18}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {isSelectMode && (note.isPinned || note.isLocked || note.isSaved) && (
        <View style={styles.badgeRow}>
          {note.isPinned && (
            <View
              style={[styles.miniPill, { backgroundColor: theme.accentSoft }]}
            >
              <MaterialIcons name="push-pin" size={11} color={theme.accent} />
              <Text style={[styles.miniPillText, { color: theme.accent }]}>
                Pinned
              </Text>
            </View>
          )}
          {note.isSaved && (
            <View
              style={[styles.miniPill, { backgroundColor: theme.system }]}
            >
              <MaterialIcons
                name="bookmark"
                size={11}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.miniPillText, { color: theme.textSecondary }]}
              >
                Saved
              </Text>
            </View>
          )}
          {note.isLocked && (
            <View
              style={[styles.miniPill, { backgroundColor: theme.system }]}
            >
              <MaterialIcons
                name="lock"
                size={11}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.miniPillText, { color: theme.textSecondary }]}
              >
                Locked
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.bodyContainer}>
        {note.attachments && note.attachments.length > 0 && (
          <View style={styles.mediaThumbWrap}>
            {note.attachments[0].type === "image" && note.attachments[0].uri ? (
              <Image
                source={{ uri: note.attachments[0].uri }}
                style={styles.mediaThumb}
                resizeMode="cover"
              />
            ) : note.attachments[0].type === "drawing" &&
              note.attachments[0].strokes ? (
              <DrawingPreview
                strokes={note.attachments[0].strokes}
                canvasWidth={note.attachments[0].canvasWidth}
                canvasHeight={note.attachments[0].canvasHeight}
                height={viewMode === "grid" ? 72 : 96}
              />
            ) : null}
          </View>
        )}

        {parsedLines.length === 0 ? (
          !(note.attachments && note.attachments.length > 0) && (
            <Text
              style={[
                styles.bodyText,
                { color: theme.textSecondary, fontStyle: "italic" },
              ]}
              numberOfLines={2}
            >
              Empty note
            </Text>
          )
        ) : (
          parsedLines.map((line) => {
            if (line.type === "table") {
              return (
                <View
                  key={line.index}
                  style={[
                    styles.tablePreviewPill,
                    {
                      backgroundColor: theme.system,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="table-chart"
                    size={12}
                    color={theme.accent}
                  />
                  <Text
                    style={[
                      styles.tablePreviewText,
                      { color: theme.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {line.text}
                  </Text>
                </View>
              );
            }
            if (line.type === "checkbox") {
              return (
                <View key={line.index} style={styles.checkRow}>
                  <MaterialIcons
                    name={
                      line.checked ? "check-box" : "check-box-outline-blank"
                    }
                    size={14}
                    color={line.checked ? theme.accent : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.bodyText,
                      baseTextStyle,
                      styles.checkText,
                      line.checked && {
                        color: theme.textSecondary,
                        textDecorationLine: "line-through",
                        opacity: 0.75,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {line.text || " "}
                  </Text>
                </View>
              );
            }

            if (line.type === "heading") {
              return (
                <Text
                  key={line.index}
                  style={[
                    styles.bodyText,
                    baseTextStyle,
                    {
                      color: note.format?.textColor || theme.textHeading,
                      fontFamily: FontFamily.screenHeader,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {line.text}
                </Text>
              );
            }

            if (line.type === "quote") {
              return (
                <View
                  key={line.index}
                  style={[
                    styles.quoteLine,
                    { borderLeftColor: theme.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.bodyText,
                      baseTextStyle,
                      { fontFamily: FontFamily.bodyItalic },
                    ]}
                    numberOfLines={1}
                  >
                    {line.text}
                  </Text>
                </View>
              );
            }

            if (line.type === "bullet") {
              return (
                <Text
                  key={line.index}
                  style={[styles.bodyText, baseTextStyle]}
                  numberOfLines={1}
                >
                  {`• ${line.text}`}
                </Text>
              );
            }

            if (!line.text.trim()) return null;

            const lineSpans = note.format?.blockSpans?.[line.index];
            const segments = segmentTextWithSpans(line.text, lineSpans);

            return (
              <Text
                key={line.index}
                style={[styles.bodyText, baseTextStyle]}
                numberOfLines={2}
              >
                {segments.map((seg, segIdx) => (
                  <Text
                    key={segIdx}
                    style={{
                      fontFamily:
                        seg.attrs.bold && seg.attrs.italic
                          ? FontFamily.bodyBoldItalic
                          : seg.attrs.bold
                          ? FontFamily.bodyBold
                          : seg.attrs.italic
                          ? FontFamily.bodyItalic
                          : baseTextStyle.fontFamily,
                      textDecorationLine:
                        seg.attrs.underline && seg.attrs.strikethrough
                          ? "underline line-through"
                          : seg.attrs.underline
                          ? "underline"
                          : seg.attrs.strikethrough
                          ? "line-through"
                          : baseTextStyle.textDecorationLine,
                      color: seg.attrs.color || baseTextStyle.color,
                    }}
                  >
                    {seg.text}
                  </Text>
                ))}
              </Text>
            );
          })
        )}
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
          {formatRelativeTime(note.updatedAt || note.createdAt)}
        </Text>
        <View style={styles.footerPills}>
          {note.attachments && note.attachments.length > 0 && (
            <View
              style={[styles.checkPill, { backgroundColor: theme.system }]}
            >
              <MaterialIcons
                name={
                  note.attachments[0].type === "drawing" ? "draw" : "image"
                }
                size={11}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.checkPillText, { color: theme.textSecondary }]}
              >
                {note.attachments.length}
              </Text>
            </View>
          )}
          {checklistStats.total > 0 && (
            <View
              style={[
                styles.checkPill,
                {
                  backgroundColor:
                    checklistStats.completed === checklistStats.total
                      ? theme.accentSoft
                      : theme.system,
                },
              ]}
            >
              <MaterialIcons
                name="check-circle-outline"
                size={11}
                color={
                  checklistStats.completed === checklistStats.total
                    ? theme.accent
                    : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.checkPillText,
                  {
                    color:
                      checklistStats.completed === checklistStats.total
                        ? theme.accent
                        : theme.textSecondary,
                  },
                ]}
              >
                {checklistStats.completed}/{checklistStats.total}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Border.br_3xs + 2,
    padding: 12,
    marginBottom: 10,
    justifyContent: "space-between",
  },
  gridCard: {
    flex: 1,
    minHeight: 146,
    maxWidth: "48.8%",
  },
  listCard: {
    width: "100%",
    minHeight: 96,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.header5,
    fontSize: FontSize.body_size + 1,
    lineHeight: 21,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusIcon: {
    marginRight: 1,
  },
  selectCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 6,
  },
  miniPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  miniPillText: {
    fontFamily: FontFamily.captions,
    fontSize: 10,
  },
  bodyContainer: {
    flex: 1,
    gap: 3,
    marginBottom: 10,
  },
  bodyText: {
    fontSize: FontSize.size_smi + 0.5,
    lineHeight: 18,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  checkText: {
    flex: 1,
  },
  quoteLine: {
    borderLeftWidth: 2,
    paddingLeft: 6,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  timestamp: {
    fontFamily: FontFamily.captions,
    fontSize: FontSize.captions_size,
  },
  checkPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  checkPillText: {
    fontFamily: FontFamily.captions,
    fontSize: 10,
  },
  footerPills: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  mediaThumbWrap: {
    marginBottom: 6,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  mediaThumb: {
    width: "100%",
    height: 92,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  tablePreviewPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 2,
  },
  tablePreviewText: {
    flex: 1,
    fontFamily: FontFamily.captions,
    fontSize: 11,
  },
});
