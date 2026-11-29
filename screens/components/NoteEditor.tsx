import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  BackHandler,
  TextStyle,
  NativeSyntheticEvent,
  TextInputSelectionChangeEventData,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Note,
  NoteFontSize,
  NoteFormat,
  TextAlign,
  TextStyleRange,
} from "../../types/app";
import {
  Border,
  FontFamily,
  FontSize,
  NOTE_CARD_TINTS,
  NOTE_TEXT_COLORS,
} from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";
import {
  deriveNoteTitle,
  parseContentLines,
  resolveNoteCardBackground,
} from "../../util/noteUtils";
import {
  InlineStyleAttrs,
  adjustSpansForTextChange,
  applyStyleToRange,
  getColorInRange,
  isStyleActiveInRange,
  normalizeSpans,
  segmentTextWithSpans,
} from "../../util/richText";

type BlockType = "text" | "checkbox" | "heading" | "bullet" | "quote";

interface EditorBlock {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
  spans: TextStyleRange[];
}

interface EditorSnapshot {
  title: string;
  blocks: EditorBlock[];
  format: NoteFormat;
}

interface SelectionState {
  blockId: string;
  start: number;
  end: number;
}

interface NoteEditorProps {
  initialNote?: Note;
  initialLocked?: boolean;
  onSave: (payload: {
    title: string;
    content: string;
    format: NoteFormat;
    isPinned: boolean;
    isSaved: boolean;
    isLocked: boolean;
    isArchived: boolean;
  }) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

let blockCounter = 1;
function makeBlockId(): string {
  blockCounter += 1;
  return `blk_${Date.now()}_${blockCounter}`;
}

function contentToBlocks(
  content: string,
  blockSpans?: Record<number, TextStyleRange[]>
): EditorBlock[] {
  if (!content) {
    return [{ id: makeBlockId(), type: "text", text: "", spans: [] }];
  }
  const parsed = parseContentLines(content);
  if (parsed.length === 0) {
    return [{ id: makeBlockId(), type: "text", text: "", spans: [] }];
  }

  // Merge consecutive plain "text" lines into a single multiline text block
  // so pressing Enter in normal body text never switches TextInputs or dismisses the keyboard.
  const blocks: EditorBlock[] = [];
  for (const line of parsed) {
    const lineSpans = blockSpans?.[line.index] ?? [];
    const prev = blocks[blocks.length - 1];
    if (line.type === "text" && prev && prev.type === "text") {
      const offset = prev.text.length + 1;
      prev.text = `${prev.text}\n${line.text}`;
      if (lineSpans.length > 0) {
        prev.spans = normalizeSpans(
          [
            ...prev.spans,
            ...lineSpans.map((sp) => ({
              ...sp,
              start: sp.start + offset,
              end: sp.end + offset,
            })),
          ],
          prev.text.length
        );
      }
    } else {
      blocks.push({
        id: makeBlockId(),
        type: line.type,
        text: line.text,
        checked: line.checked,
        spans: normalizeSpans(lineSpans, line.text.length),
      });
    }
  }
  return blocks;
}

function serializeBlocks(blocks: EditorBlock[]): {
  content: string;
  blockSpans: Record<number, TextStyleRange[]>;
} {
  const lines: string[] = [];
  const blockSpans: Record<number, TextStyleRange[]> = {};

  for (const block of blocks) {
    if (block.type === "text") {
      const subLines = block.text.split("\n");
      let charOffset = 0;
      for (const sub of subLines) {
        const lineIdx = lines.length;
        lines.push(sub);
        const subEnd = charOffset + sub.length;
        const subSpans: TextStyleRange[] = [];
        for (const sp of block.spans) {
          const overlapStart = Math.max(sp.start, charOffset);
          const overlapEnd = Math.min(sp.end, subEnd);
          if (overlapEnd > overlapStart) {
            subSpans.push({
              ...sp,
              start: overlapStart - charOffset,
              end: overlapEnd - charOffset,
            });
          }
        }
        if (subSpans.length > 0) {
          blockSpans[lineIdx] = normalizeSpans(subSpans, sub.length);
        }
        charOffset = subEnd + 1;
      }
    } else {
      const lineIdx = lines.length;
      if (block.type === "checkbox") {
        lines.push(`${block.checked ? "- [x] " : "- [ ] "}${block.text}`);
      } else if (block.type === "heading") {
        lines.push(`# ${block.text}`);
      } else if (block.type === "bullet") {
        lines.push(`• ${block.text}`);
      } else if (block.type === "quote") {
        lines.push(`> ${block.text}`);
      }
      if (block.spans.length > 0) {
        blockSpans[lineIdx] = normalizeSpans(block.spans, block.text.length);
      }
    }
  }

  return { content: lines.join("\n"), blockSpans };
}

function cloneBlocks(blocks: EditorBlock[]): EditorBlock[] {
  return blocks.map((b) => ({
    ...b,
    spans: b.spans.map((sp) => ({ ...sp })),
  }));
}

function buildFontFamily(bold?: boolean, italic?: boolean): string {
  if (bold && italic) return FontFamily.bodyBoldItalic;
  if (bold) return FontFamily.bodyBold;
  if (italic) return FontFamily.bodyItalic;
  return FontFamily.body;
}

function buildTextDecoration(
  underline?: boolean,
  strikethrough?: boolean
): TextStyle["textDecorationLine"] {
  if (underline && strikethrough) return "underline line-through";
  if (underline) return "underline";
  if (strikethrough) return "line-through";
  return "none";
}

/**
 * Toolbar button that never steals focus from the active Android TextInput,
 * preventing keyboard dismissal and text-selection clearing on Android 14-16.
 */
const ToolbarButton: React.FC<{
  onPress: () => void;
  disabled?: boolean;
  style?: object;
  accessibilityLabel?: string;
  children: React.ReactNode;
}> = ({ onPress, disabled, style, accessibilityLabel, children }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    focusable={false}
    accessibilityLabel={accessibilityLabel}
    style={({ pressed }) => [style, pressed && !disabled && { opacity: 0.7 }]}
  >
    {children}
  </Pressable>
);

export const NoteEditor: React.FC<NoteEditorProps> = ({
  initialNote,
  initialLocked = false,
  onSave,
  onDelete,
  onCancel,
}) => {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const initialBlocks = useMemo(
    () =>
      contentToBlocks(
        initialNote?.content ?? "",
        initialNote?.format?.blockSpans
      ),
    [initialNote?.id]
  );

  const initialFormat: NoteFormat = useMemo(
    () => ({
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      textAlign: "left",
      fontSize: "normal",
      textColor: null,
      cardColor: null,
      ...(initialNote?.format ?? {}),
    }),
    [initialNote?.id]
  );

  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [blocks, setBlocks] = useState<EditorBlock[]>(initialBlocks);
  const [format, setFormat] = useState<NoteFormat>(initialFormat);
  const [typingStyle, setTypingStyle] = useState<InlineStyleAttrs>({
    bold: Boolean(initialNote?.format?.bold),
    italic: Boolean(initialNote?.format?.italic),
    underline: Boolean(initialNote?.format?.underline),
    strikethrough: Boolean(initialNote?.format?.strikethrough),
    color: initialNote?.format?.textColor ?? null,
  });

  const [isPinned, setIsPinned] = useState(initialNote?.isPinned ?? false);
  const [isSaved, setIsSaved] = useState(initialNote?.isSaved ?? false);
  const [isLocked, setIsLocked] = useState(
    initialNote?.isLocked ?? initialLocked
  );
  const [isArchived, setIsArchived] = useState(
    initialNote?.isArchived ?? false
  );

  const [activeBlockId, setActiveBlockId] = useState<string>(
    initialBlocks[0]?.id ?? ""
  );
  const [activeSelection, setActiveSelection] = useState<SelectionState>({
    blockId: initialBlocks[0]?.id ?? "",
    start: 0,
    end: 0,
  });
  const [formatDrawerOpen, setFormatDrawerOpen] = useState(false);
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);

  // Undo / Redo history stacks
  const [undoStack, setUndoStack] = useState<EditorSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<EditorSnapshot[]>([]);
  const lastHistoryPushRef = useRef<number>(0);
  const inputRefs = useRef<Record<string, TextInput | null>>({});
  const selectionRef = useRef<SelectionState>({
    blockId: initialBlocks[0]?.id ?? "",
    start: 0,
    end: 0,
  });
  const lastRangeSelectionRef = useRef<(SelectionState & { ts: number }) | null>(
    null
  );

  const serialized = useMemo(() => serializeBlocks(blocks), [blocks]);

  const initialSerializedRef = useRef(
    JSON.stringify({
      title: initialNote?.title ?? "",
      content: initialNote?.content ?? "",
      blockSpans: initialNote?.format?.blockSpans ?? {},
      textAlign: initialFormat.textAlign ?? "left",
      fontSize: initialFormat.fontSize ?? "normal",
      cardColor: initialFormat.cardColor ?? null,
      isPinned: initialNote?.isPinned ?? false,
      isSaved: initialNote?.isSaved ?? false,
      isLocked: initialNote?.isLocked ?? initialLocked,
      isArchived: initialNote?.isArchived ?? false,
    })
  );

  const isDirty = useMemo(() => {
    const currentSerialized = JSON.stringify({
      title,
      content: serialized.content,
      blockSpans: serialized.blockSpans,
      textAlign: format.textAlign ?? "left",
      fontSize: format.fontSize ?? "normal",
      cardColor: format.cardColor ?? null,
      isPinned,
      isSaved,
      isLocked,
      isArchived,
    });
    return currentSerialized !== initialSerializedRef.current;
  }, [
    title,
    serialized,
    format.textAlign,
    format.fontSize,
    format.cardColor,
    isPinned,
    isSaved,
    isLocked,
    isArchived,
  ]);

  const pushHistory = useCallback(
    (force = false) => {
      const now = Date.now();
      if (!force && now - lastHistoryPushRef.current < 450) {
        return;
      }
      lastHistoryPushRef.current = now;
      setUndoStack((prev) => [
        ...prev.slice(-39),
        {
          title,
          blocks: cloneBlocks(blocks),
          format: { ...format },
        },
      ]);
      setRedoStack([]);
    },
    [title, blocks, format]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      { title, blocks: cloneBlocks(blocks), format: { ...format } },
    ]);
    setUndoStack((prev) => prev.slice(0, -1));
    setTitle(previous.title);
    setBlocks(cloneBlocks(previous.blocks));
    setFormat({ ...previous.format });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      { title, blocks: cloneBlocks(blocks), format: { ...format } },
    ]);
    setRedoStack((prev) => prev.slice(0, -1));
    setTitle(next.title);
    setBlocks(cloneBlocks(next.blocks));
    setFormat({ ...next.format });
  };

  const handleSavePress = useCallback(() => {
    const hasContent =
      title.trim().length > 0 ||
      blocks.some((b) => b.text.trim().length > 0 || b.type === "checkbox");

    if (!hasContent) {
      Alert.alert(
        "Empty Note",
        "Write something before saving, or tap Discard to go back.",
        [
          { text: "Keep Editing", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: onCancel },
        ]
      );
      return;
    }

    onSave({
      title: deriveNoteTitle(title, serialized.content),
      content: serialized.content,
      format: {
        ...format,
        blockSpans: serialized.blockSpans,
      },
      isPinned,
      isSaved,
      isLocked,
      isArchived,
    });
  }, [
    title,
    blocks,
    serialized,
    format,
    isPinned,
    isSaved,
    isLocked,
    isArchived,
    onSave,
    onCancel,
  ]);

  const handleBackPress = useCallback(() => {
    if (!isDirty) {
      onCancel();
      return true;
    }
    Alert.alert(
      "Unsaved Changes",
      "Do you want to save your changes before leaving?",
      [
        { text: "Keep Editing", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: onCancel },
        { text: "Save", onPress: handleSavePress },
      ]
    );
    return true;
  }, [isDirty, onCancel, handleSavePress]);

  useEffect(() => {
    const sub = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress
    );
    return () => sub.remove();
  }, [handleBackPress]);

  const activeBlock = useMemo(
    () =>
      blocks.find((b) => b.id === activeBlockId) ?? blocks[blocks.length - 1],
    [blocks, activeBlockId]
  );

  const focusBlock = (id: string) => {
    setActiveBlockId(id);
    const immediate = inputRefs.current[id];
    if (immediate) {
      immediate.focus();
    } else {
      requestAnimationFrame(() => {
        inputRefs.current[id]?.focus();
      });
    }
  };

  const handleSelectionChange = (
    blockId: string,
    e: NativeSyntheticEvent<TextInputSelectionChangeEventData>
  ) => {
    const { start, end } = e.nativeEvent.selection;
    const nextSel: SelectionState = { blockId, start, end };
    selectionRef.current = nextSel;
    if (end > start) {
      lastRangeSelectionRef.current = { ...nextSel, ts: Date.now() };
    }
    setActiveSelection(nextSel);
  };

  const getEffectiveSelection = (): SelectionState => {
    const cur = selectionRef.current;
    if (cur.end > cur.start) return cur;
    const recent = lastRangeSelectionRef.current;
    if (recent && Date.now() - recent.ts < 400) {
      return {
        blockId: recent.blockId,
        start: recent.start,
        end: recent.end,
      };
    }
    return cur;
  };

  const handleChangeBlockText = (id: string, nextText: string) => {
    pushHistory(false);
    setBlocks((prev) =>
      prev.map((blk) => {
        if (blk.id !== id) return blk;
        const nextSpans = adjustSpansForTextChange(
          blk.text,
          nextText,
          blk.spans,
          typingStyle
        );
        return { ...blk, text: nextText, spans: nextSpans };
      })
    );
  };

  const handleToggleBlockCheckbox = (id: string) => {
    pushHistory(true);
    setBlocks((prev) =>
      prev.map((blk) =>
        blk.id === id ? { ...blk, checked: !blk.checked } : blk
      )
    );
  };

  const handleSubmitBlock = (id: string) => {
    pushHistory(true);
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const current = blocks[idx];

    if (current.type === "text") return;

    // Pressing Enter on an empty special block reverts it to plain text
    if (current.text.trim() === "") {
      setBlocks((prev) =>
        prev.map((blk) =>
          blk.id === id
            ? { ...blk, type: "text", checked: undefined }
            : blk
        )
      );
      return;
    }

    const nextType: BlockType =
      current.type === "checkbox" || current.type === "bullet"
        ? current.type
        : "text";
    const newBlock: EditorBlock = {
      id: makeBlockId(),
      type: nextType,
      text: "",
      checked: nextType === "checkbox" ? false : undefined,
      spans: [],
    };
    const next = [...blocks];
    next.splice(idx + 1, 0, newBlock);
    setBlocks(next);
    focusBlock(newBlock.id);
  };

  const handleBlockKeyPress = (id: string, key: string) => {
    if (key !== "Backspace") return;
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const current = blocks[idx];

    if (current.text === "") {
      pushHistory(true);
      if (current.type !== "text") {
        // First backspace removes checkbox/heading/bullet/quote prefix
        setBlocks((prev) =>
          prev.map((blk) =>
            blk.id === id
              ? { ...blk, type: "text", checked: undefined }
              : blk
          )
        );
      } else if (blocks.length > 1) {
        const prevBlock = blocks[Math.max(0, idx - 1)];
        setBlocks((prev) => prev.filter((blk) => blk.id !== id));
        focusBlock(prevBlock.id);
      }
    }
  };

  const handleToggleBlockType = (targetType: BlockType) => {
    pushHistory(true);
    const current = activeBlock;
    if (!current) return;

    // Clicking active block type again reverts to plain text
    if (current.type === targetType) {
      setBlocks((prev) =>
        prev.map((blk) =>
          blk.id === current.id
            ? { ...blk, type: "text", checked: undefined }
            : blk
        )
      );
      return;
    }

    // Adding a checkbox or bullet when current text block has text creates a new row below
    if (
      (targetType === "checkbox" || targetType === "bullet") &&
      current.text.trim().length > 0 &&
      current.type === "text"
    ) {
      const idx = blocks.findIndex((b) => b.id === current.id);
      const newBlock: EditorBlock = {
        id: makeBlockId(),
        type: targetType,
        text: "",
        checked: targetType === "checkbox" ? false : undefined,
        spans: [],
      };
      const next = [...blocks];
      next.splice(idx + 1, 0, newBlock);
      setBlocks(next);
      focusBlock(newBlock.id);
      return;
    }

    setBlocks((prev) =>
      prev.map((blk) =>
        blk.id === current.id
          ? {
              ...blk,
              type: targetType,
              checked: targetType === "checkbox" ? false : undefined,
            }
          : blk
      )
    );
  };

  /**
   * Toggle inline bold / italic / underline / strikethrough:
   * - If user highlighted a word or range -> formats ONLY the selected range and preserves selection.
   * - If no text is highlighted -> toggles active typing format for newly typed text.
   */
  const handleToggleInlineStyle = (
    key: "bold" | "italic" | "underline" | "strikethrough"
  ) => {
    const sel = getEffectiveSelection();
    const targetBlock = blocks.find((b) => b.id === sel.blockId) ?? activeBlock;

    if (targetBlock && sel.blockId === targetBlock.id && sel.end > sel.start) {
      pushHistory(true);
      const currentlyActive = isStyleActiveInRange(
        targetBlock.spans,
        sel.start,
        sel.end,
        key
      );
      const nextValue = !currentlyActive;

      setBlocks((prev) =>
        prev.map((blk) => {
          if (blk.id !== targetBlock.id) return blk;
          return {
            ...blk,
            spans: applyStyleToRange(
              blk.spans,
              sel.start,
              sel.end,
              { [key]: nextValue },
              blk.text.length
            ),
          };
        })
      );

      // Keep the highlighted selection intact on Android/iOS without dismissing keyboard
      const preserved = { start: sel.start, end: sel.end };
      requestAnimationFrame(() => {
        const ref = inputRefs.current[targetBlock.id];
        if (ref && Platform.OS !== "web") {
          ref.setNativeProps({ selection: preserved });
        }
      });
      return;
    }

    // Caret only -> toggle typing style for next typed characters
    setTypingStyle((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectTextColor = (colorValue: string | null) => {
    const sel = getEffectiveSelection();
    const targetBlock = blocks.find((b) => b.id === sel.blockId) ?? activeBlock;

    if (targetBlock && sel.blockId === targetBlock.id && sel.end > sel.start) {
      pushHistory(true);
      setBlocks((prev) =>
        prev.map((blk) => {
          if (blk.id !== targetBlock.id) return blk;
          return {
            ...blk,
            spans: applyStyleToRange(
              blk.spans,
              sel.start,
              sel.end,
              { color: colorValue },
              blk.text.length
            ),
          };
        })
      );

      const preserved = { start: sel.start, end: sel.end };
      requestAnimationFrame(() => {
        const ref = inputRefs.current[targetBlock.id];
        if (ref && Platform.OS !== "web") {
          ref.setNativeProps({ selection: preserved });
        }
      });
      return;
    }

    setTypingStyle((prev) => ({ ...prev, color: colorValue }));
    setFormat((prev) => ({ ...prev, textColor: colorValue }));
  };

  const updateNoteFormat = (patch: Partial<NoteFormat>) => {
    pushHistory(true);
    setFormat((prev) => ({ ...prev, ...patch }));
  };

  // Compute toolbar active highlight state based on current selection or typingStyle
  const hasActiveRangeSelection =
    Boolean(activeBlock) &&
    activeSelection.blockId === activeBlock?.id &&
    activeSelection.end > activeSelection.start;

  const isBoldActive = hasActiveRangeSelection
    ? isStyleActiveInRange(
        activeBlock!.spans,
        activeSelection.start,
        activeSelection.end,
        "bold"
      )
    : Boolean(typingStyle.bold);

  const isItalicActive = hasActiveRangeSelection
    ? isStyleActiveInRange(
        activeBlock!.spans,
        activeSelection.start,
        activeSelection.end,
        "italic"
      )
    : Boolean(typingStyle.italic);

  const isUnderlineActive = hasActiveRangeSelection
    ? isStyleActiveInRange(
        activeBlock!.spans,
        activeSelection.start,
        activeSelection.end,
        "underline"
      )
    : Boolean(typingStyle.underline);

  const isStrikeActive = hasActiveRangeSelection
    ? isStyleActiveInRange(
        activeBlock!.spans,
        activeSelection.start,
        activeSelection.end,
        "strikethrough"
      )
    : Boolean(typingStyle.strikethrough);

  const activeTextColor = hasActiveRangeSelection
    ? getColorInRange(
        activeBlock!.spans,
        activeSelection.start,
        activeSelection.end
      )
    : typingStyle.color ?? null;

  const bodyFontSize =
    format.fontSize === "small"
      ? 14
      : format.fontSize === "large"
      ? 19
      : 16;

  const baseInputStyle: TextStyle = {
    color: format.textColor || theme.textHeading,
    fontSize: bodyFontSize,
    lineHeight: bodyFontSize + 8,
    textAlign: format.textAlign || "left",
    fontFamily: FontFamily.body,
  };

  const editorSurfaceBg = resolveNoteCardBackground(
    format.cardColor,
    isDark,
    theme.bg
  );

  const wordCount = useMemo(() => {
    const joined = blocks.map((b) => b.text).join(" ").trim();
    return joined ? joined.split(/\s+/).length : 0;
  }, [blocks]);

  const charCount = useMemo(
    () => blocks.reduce((sum, b) => sum + b.text.length, 0),
    [blocks]
  );

  const renderBlockChildren = (block: EditorBlock, isChecked: boolean) => {
    const isHeading = block.type === "heading";
    const isQuote = block.type === "quote";

    if (!block.text) {
      return <Text>{""}</Text>;
    }

    const segments = segmentTextWithSpans(block.text, block.spans);
    return segments.map((seg, idx) => {
      const segBold = Boolean(seg.attrs.bold || isHeading);
      const segItalic = Boolean(seg.attrs.italic || isQuote);
      const segUnderline = Boolean(seg.attrs.underline);
      const segStrike = Boolean(seg.attrs.strikethrough || isChecked);
      const segColor = isChecked
        ? theme.textSecondary
        : seg.attrs.color ||
          (isQuote
            ? theme.textSecondary
            : format.textColor || theme.textHeading);

      return (
        <Text
          key={idx}
          style={{
            fontFamily: buildFontFamily(segBold, segItalic),
            textDecorationLine: buildTextDecoration(segUnderline, segStrike),
            color: segColor,
            fontSize: isHeading ? bodyFontSize + 4 : bodyFontSize,
          }}
        >
          {seg.text}
        </Text>
      );
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: editorSurfaceBg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Top Bar */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 8) + 4,
            borderBottomColor: theme.divider,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleBackPress}
          style={styles.headerBtn}
          accessibilityLabel="Back"
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={theme.textHeading}
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerMeta, { color: theme.textSecondary }]}>
            {initialNote ? "Edit Note" : "New Note"}
            {isLocked ? " · Locked" : ""}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={handleSavePress}
            style={[styles.saveChip, { backgroundColor: theme.accent }]}
            accessibilityLabel="Save note"
          >
            <MaterialIcons name="check" size={18} color={theme.onAccent} />
            <Text style={[styles.saveChipText, { color: theme.onAccent }]}>
              Save
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMoreMenuVisible(true)}
            style={styles.headerBtn}
            accessibilityLabel="More options"
          >
            <MaterialIcons
              name="more-vert"
              size={24}
              color={theme.textHeading}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Editor Canvas */}
      <ScrollView
        style={styles.canvas}
        contentContainerStyle={styles.canvasContent}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          style={[
            styles.titleInput,
            {
              color: theme.textHeading,
              textAlign: format.textAlign || "left",
            },
          ]}
          placeholder="Heading"
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={(text) => {
            pushHistory(false);
            setTitle(text);
          }}
          multiline
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => {
            if (blocks[0]) focusBlock(blocks[0].id);
          }}
        />

        {(isPinned || isSaved || isLocked || isArchived) && (
          <View style={styles.statusPills}>
            {isPinned && (
              <View
                style={[styles.statusPill, { backgroundColor: theme.accentSoft }]}
              >
                <MaterialIcons name="push-pin" size={12} color={theme.accent} />
                <Text style={[styles.statusPillText, { color: theme.accent }]}>
                  Pinned
                </Text>
              </View>
            )}
            {isSaved && (
              <View
                style={[styles.statusPill, { backgroundColor: theme.surface }]}
              >
                <MaterialIcons name="bookmark" size={12} color={theme.accent} />
                <Text
                  style={[styles.statusPillText, { color: theme.textSecondary }]}
                >
                  Saved
                </Text>
              </View>
            )}
            {isLocked && (
              <View
                style={[styles.statusPill, { backgroundColor: theme.surface }]}
              >
                <MaterialIcons name="lock" size={12} color={theme.accent} />
                <Text
                  style={[styles.statusPillText, { color: theme.textSecondary }]}
                >
                  Locked
                </Text>
              </View>
            )}
            {isArchived && (
              <View
                style={[styles.statusPill, { backgroundColor: theme.surface }]}
              >
                <MaterialIcons
                  name="inventory-2"
                  size={12}
                  color={theme.textSecondary}
                />
                <Text
                  style={[styles.statusPillText, { color: theme.textSecondary }]}
                >
                  Archived
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.blocksContainer}>
          {blocks.map((block, index) => {
            const isChecked = block.type === "checkbox" && Boolean(block.checked);
            const isMultiline = block.type === "text";

            const commonProps = {
              ref: (el: TextInput | null) => {
                inputRefs.current[block.id] = el;
              },
              style: [
                styles.blockInput,
                baseInputStyle,
                isMultiline && styles.multilineBlockInput,
                block.type === "heading" && {
                  fontFamily: FontFamily.bodyBold,
                  fontSize: bodyFontSize + 4,
                  lineHeight: bodyFontSize + 12,
                },
                block.type === "quote" && {
                  fontFamily: FontFamily.bodyItalic,
                  color: theme.textSecondary,
                },
                Platform.OS === "web" && {
                  fontFamily: buildFontFamily(
                    Boolean(typingStyle.bold || block.type === "heading"),
                    Boolean(typingStyle.italic || block.type === "quote")
                  ),
                  textDecorationLine: buildTextDecoration(
                    Boolean(typingStyle.underline),
                    Boolean(typingStyle.strikethrough || isChecked)
                  ),
                },
                isChecked && {
                  color: theme.textSecondary,
                  textDecorationLine: "line-through" as const,
                  opacity: 0.72,
                },
              ],
              placeholder:
                index === 0 && blocks.length === 1
                  ? "Start typing your note..."
                  : block.type === "checkbox"
                  ? "To-do item"
                  : block.type === "heading"
                  ? "Section heading"
                  : block.type === "quote"
                  ? "Quote..."
                  : block.type === "bullet"
                  ? "List item"
                  : "",
              placeholderTextColor: theme.textSecondary,
              onFocus: () => setActiveBlockId(block.id),
              onSelectionChange: (
                e: NativeSyntheticEvent<TextInputSelectionChangeEventData>
              ) => handleSelectionChange(block.id, e),
              onChangeText: (text: string) =>
                handleChangeBlockText(block.id, text),
              onSubmitEditing: isMultiline
                ? undefined
                : () => handleSubmitBlock(block.id),
              onKeyPress: ({
                nativeEvent,
              }: {
                nativeEvent: { key: string };
              }) => handleBlockKeyPress(block.id, nativeEvent.key),
              multiline: isMultiline,
              submitBehavior: (isMultiline ? "newline" : "submit") as
                | "newline"
                | "submit",
              autoFocus: !initialNote && index === 0,
              returnKeyType: (isMultiline ? "default" : "next") as
                | "default"
                | "next",
              selectionColor: theme.accent,
            };

            return (
              <View
                key={block.id}
                style={[
                  styles.blockRow,
                  block.type === "quote" && [
                    styles.quoteBlock,
                    { borderLeftColor: theme.accent },
                  ],
                ]}
              >
                {block.type === "checkbox" && (
                  <ToolbarButton
                    onPress={() => handleToggleBlockCheckbox(block.id)}
                    style={styles.checkboxBtn}
                    accessibilityLabel="Toggle item completed"
                  >
                    <MaterialIcons
                      name={
                        isChecked ? "check-box" : "check-box-outline-blank"
                      }
                      size={22}
                      color={isChecked ? theme.accent : theme.textSecondary}
                    />
                  </ToolbarButton>
                )}

                {block.type === "bullet" && (
                  <Text
                    style={[
                      styles.bulletMark,
                      { color: theme.accent, fontSize: bodyFontSize + 2 },
                    ]}
                  >
                    •
                  </Text>
                )}

                {Platform.OS === "web" ? (
                  <TextInput {...commonProps} value={block.text} />
                ) : (
                  <TextInput {...commonProps}>
                    {renderBlockChildren(block, isChecked)}
                  </TextInput>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Extra Menu — Formatting Drawer (plain View so taps never dismiss keyboard) */}
      {formatDrawerOpen && (
        <View
          style={[
            styles.formatDrawer,
            {
              backgroundColor: theme.surfaceElevated,
              borderTopColor: theme.border,
            },
          ]}
        >
          <View style={styles.formatDrawerContent}>
            {/* Row 1: Inline Text Style + Alignment */}
            <View style={styles.formatRow}>
              <ToolbarButton
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: isBoldActive
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => handleToggleInlineStyle("bold")}
                accessibilityLabel="Bold"
              >
                <MaterialIcons
                  name="format-bold"
                  size={20}
                  color={isBoldActive ? theme.onAccent : theme.textHeading}
                />
              </ToolbarButton>

              <ToolbarButton
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: isItalicActive
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => handleToggleInlineStyle("italic")}
                accessibilityLabel="Italic"
              >
                <MaterialIcons
                  name="format-italic"
                  size={20}
                  color={isItalicActive ? theme.onAccent : theme.textHeading}
                />
              </ToolbarButton>

              <ToolbarButton
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: isUnderlineActive
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => handleToggleInlineStyle("underline")}
                accessibilityLabel="Underline"
              >
                <MaterialIcons
                  name="format-underlined"
                  size={20}
                  color={isUnderlineActive ? theme.onAccent : theme.textHeading}
                />
              </ToolbarButton>

              <ToolbarButton
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: isStrikeActive
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => handleToggleInlineStyle("strikethrough")}
                accessibilityLabel="Strikethrough"
              >
                <MaterialIcons
                  name="strikethrough-s"
                  size={20}
                  color={isStrikeActive ? theme.onAccent : theme.textHeading}
                />
              </ToolbarButton>

              <View
                style={[styles.vDivider, { backgroundColor: theme.divider }]}
              />

              {(["left", "center", "right"] as TextAlign[]).map((align) => {
                const active = (format.textAlign || "left") === align;
                return (
                  <ToolbarButton
                    key={align}
                    style={[
                      styles.fmtBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                      },
                    ]}
                    onPress={() => updateNoteFormat({ textAlign: align })}
                    accessibilityLabel={`Align ${align}`}
                  >
                    <MaterialIcons
                      name={
                        align === "left"
                          ? "format-align-left"
                          : align === "center"
                          ? "format-align-center"
                          : "format-align-right"
                      }
                      size={19}
                      color={active ? theme.onAccent : theme.textHeading}
                    />
                  </ToolbarButton>
                );
              })}
            </View>

            {/* Row 2: Block Types + Size */}
            <View style={styles.formatRow}>
              <ToolbarButton
                style={[
                  styles.fmtPill,
                  {
                    backgroundColor:
                      activeBlock?.type === "heading"
                        ? theme.accent
                        : theme.surface,
                  },
                ]}
                onPress={() => handleToggleBlockType("heading")}
                accessibilityLabel="Heading"
              >
                <Text
                  style={[
                    styles.fmtPillText,
                    {
                      color:
                        activeBlock?.type === "heading"
                          ? theme.onAccent
                          : theme.textHeading,
                    },
                  ]}
                >
                  H1
                </Text>
              </ToolbarButton>

              <ToolbarButton
                style={[
                  styles.fmtPill,
                  {
                    backgroundColor:
                      activeBlock?.type === "bullet"
                        ? theme.accent
                        : theme.surface,
                  },
                ]}
                onPress={() => handleToggleBlockType("bullet")}
                accessibilityLabel="Bullet list"
              >
                <MaterialIcons
                  name="format-list-bulleted"
                  size={18}
                  color={
                    activeBlock?.type === "bullet"
                      ? theme.onAccent
                      : theme.textHeading
                  }
                />
              </ToolbarButton>

              <ToolbarButton
                style={[
                  styles.fmtPill,
                  {
                    backgroundColor:
                      activeBlock?.type === "quote"
                        ? theme.accent
                        : theme.surface,
                  },
                ]}
                onPress={() => handleToggleBlockType("quote")}
                accessibilityLabel="Quote"
              >
                <MaterialIcons
                  name="format-quote"
                  size={18}
                  color={
                    activeBlock?.type === "quote"
                      ? theme.onAccent
                      : theme.textHeading
                  }
                />
              </ToolbarButton>

              <View
                style={[styles.vDivider, { backgroundColor: theme.divider }]}
              />

              {(
                [
                  { id: "small", label: "S" },
                  { id: "normal", label: "M" },
                  { id: "large", label: "L" },
                ] as { id: NoteFontSize; label: string }[]
              ).map((sz) => {
                const active = (format.fontSize || "normal") === sz.id;
                return (
                  <ToolbarButton
                    key={sz.id}
                    style={[
                      styles.fmtBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                      },
                    ]}
                    onPress={() => updateNoteFormat({ fontSize: sz.id })}
                    accessibilityLabel={`Font size ${sz.label}`}
                  >
                    <Text
                      style={[
                        styles.fmtPillText,
                        { color: active ? theme.onAccent : theme.textHeading },
                      ]}
                    >
                      {sz.label}
                    </Text>
                  </ToolbarButton>
                );
              })}
            </View>

            {/* Row 3: Text Color Picker */}
            <View style={styles.swatchSection}>
              <Text
                style={[styles.swatchLabel, { color: theme.textSecondary }]}
              >
                Text Color
              </Text>
              <View style={styles.swatchRow}>
                {NOTE_TEXT_COLORS.map((col) => {
                  const active = (activeTextColor ?? null) === col.value;
                  return (
                    <ToolbarButton
                      key={col.label}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: col.value ?? theme.textHeading,
                          borderColor: active ? theme.accent : theme.border,
                          borderWidth: active ? 2.5 : 1,
                        },
                      ]}
                      onPress={() => handleSelectTextColor(col.value)}
                      accessibilityLabel={`Text color ${col.label}`}
                    >
                      {col.value === null && (
                        <MaterialIcons
                          name="format-color-reset"
                          size={13}
                          color={theme.bg}
                        />
                      )}
                    </ToolbarButton>
                  );
                })}
              </View>
            </View>

            {/* Row 4: Card Background Tint */}
            <View style={styles.swatchSection}>
              <Text
                style={[styles.swatchLabel, { color: theme.textSecondary }]}
              >
                Note Tint
              </Text>
              <View style={styles.swatchRow}>
                {NOTE_CARD_TINTS.map((tint) => {
                  const active =
                    (format.cardColor ?? null) ===
                    (tint.label === "Default" ? null : tint.label);
                  return (
                    <ToolbarButton
                      key={tint.label}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor:
                            tint.label === "Default"
                              ? theme.surface
                              : tint.swatch,
                          borderColor: active ? theme.textHeading : theme.border,
                          borderWidth: active ? 2.5 : 1,
                        },
                      ]}
                      onPress={() =>
                        updateNoteFormat({
                          cardColor:
                            tint.label === "Default" ? null : tint.label,
                        })
                      }
                      accessibilityLabel={`Note tint ${tint.label}`}
                    >
                      {active && (
                        <MaterialIcons
                          name="check"
                          size={14}
                          color={
                            tint.label === "Default"
                              ? theme.textHeading
                              : "#FFFFFF"
                          }
                        />
                      )}
                    </ToolbarButton>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Editor Control Panel above Keyboard */}
      <View
        style={[
          styles.controlPanel,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            paddingBottom: Math.max(insets.bottom, 6),
          },
        ]}
      >
        <View style={styles.controlGroup}>
          <ToolbarButton
            style={[
              styles.ctrlBtn,
              activeBlock?.type === "checkbox" && {
                backgroundColor: theme.accentSoft,
              },
            ]}
            onPress={() => handleToggleBlockType("checkbox")}
            accessibilityLabel="Toggle checklist"
          >
            <MaterialIcons
              name="check-box"
              size={22}
              color={
                activeBlock?.type === "checkbox"
                  ? theme.accent
                  : theme.textHeading
              }
            />
          </ToolbarButton>

          <ToolbarButton
            style={[
              styles.ctrlBtn,
              formatDrawerOpen && { backgroundColor: theme.accentSoft },
            ]}
            onPress={() => setFormatDrawerOpen((prev) => !prev)}
            accessibilityLabel="Text formatting"
          >
            <MaterialIcons
              name="text-format"
              size={24}
              color={formatDrawerOpen ? theme.accent : theme.textHeading}
            />
          </ToolbarButton>

          <ToolbarButton
            style={styles.ctrlBtn}
            onPress={() => handleToggleBlockType("bullet")}
            accessibilityLabel="Bullet list"
          >
            <MaterialIcons
              name="format-list-bulleted"
              size={22}
              color={
                activeBlock?.type === "bullet"
                  ? theme.accent
                  : theme.textHeading
              }
            />
          </ToolbarButton>
        </View>

        <View style={styles.controlGroup}>
          <ToolbarButton
            style={[
              styles.ctrlBtn,
              undoStack.length === 0 && styles.inactiveCtrl,
            ]}
            disabled={undoStack.length === 0}
            onPress={handleUndo}
            accessibilityLabel="Undo"
          >
            <MaterialIcons
              name="undo"
              size={22}
              color={
                undoStack.length > 0 ? theme.textHeading : theme.textSecondary
              }
            />
          </ToolbarButton>

          <ToolbarButton
            style={[
              styles.ctrlBtn,
              redoStack.length === 0 && styles.inactiveCtrl,
            ]}
            disabled={redoStack.length === 0}
            onPress={handleRedo}
            accessibilityLabel="Redo"
          >
            <MaterialIcons
              name="redo"
              size={22}
              color={
                redoStack.length > 0 ? theme.textHeading : theme.textSecondary
              }
            />
          </ToolbarButton>
        </View>
      </View>

      {/* More Settings Modal */}
      <Modal
        visible={moreMenuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMoreMenuVisible(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setMoreMenuVisible(false)}
        >
          <Pressable
            style={[
              styles.moreSheet,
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
            <Text style={[styles.moreTitle, { color: theme.textHeading }]}>
              Note Options
            </Text>

            <View
              style={[
                styles.statsRow,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.statsText, { color: theme.textSecondary }]}>
                {wordCount} {wordCount === 1 ? "word" : "words"} · {charCount}{" "}
                chars
              </Text>
              {initialNote && (
                <Text
                  style={[styles.statsText, { color: theme.textSecondary }]}
                >
                  Created{" "}
                  {new Date(initialNote.createdAt).toLocaleDateString()}
                </Text>
              )}
            </View>

            <View style={styles.moreList}>
              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={() => {
                  setIsPinned((p) => !p);
                  setMoreMenuVisible(false);
                }}
              >
                <MaterialIcons
                  name="push-pin"
                  size={20}
                  color={isPinned ? theme.accent : theme.textHeading}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  {isPinned ? "Unpin Note" : "Pin to Top"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={() => {
                  setIsSaved((s) => !s);
                  setMoreMenuVisible(false);
                }}
              >
                <MaterialIcons
                  name={isSaved ? "bookmark" : "bookmark-border"}
                  size={20}
                  color={isSaved ? theme.accent : theme.textHeading}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  {isSaved ? "Remove from Saved" : "Save Note"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={() => {
                  setIsLocked((l) => !l);
                  setMoreMenuVisible(false);
                }}
              >
                <MaterialIcons
                  name={isLocked ? "lock-open" : "lock-outline"}
                  size={20}
                  color={isLocked ? theme.accent : theme.textHeading}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  {isLocked ? "Unlock Note" : "Move to Locked"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={() => {
                  setIsArchived((a) => !a);
                  setMoreMenuVisible(false);
                }}
              >
                <MaterialIcons
                  name={isArchived ? "unarchive" : "archive"}
                  size={20}
                  color={isArchived ? theme.accent : theme.textHeading}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  {isArchived ? "Unarchive Note" : "Archive Note"}
                </Text>
              </TouchableOpacity>

              {onDelete && (
                <TouchableOpacity
                  style={[
                    styles.moreRow,
                    { backgroundColor: theme.dangerSoft },
                  ]}
                  onPress={() => {
                    setMoreMenuVisible(false);
                    Alert.alert(
                      "Delete Note",
                      "Permanently delete this note?",
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Delete",
                          style: "destructive",
                          onPress: onDelete,
                        },
                      ]
                    );
                  }}
                >
                  <MaterialIcons
                    name="delete-outline"
                    size={20}
                    color={theme.danger}
                  />
                  <Text style={[styles.moreRowText, { color: theme.danger }]}>
                    Delete Note
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerMeta: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  saveChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  saveChipText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 13,
  },
  canvas: {
    flex: 1,
  },
  canvasContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 80,
    flexGrow: 1,
  },
  titleInput: {
    fontFamily: FontFamily.bodyBold,
    fontSize: FontSize.title_size + 2,
    lineHeight: 30,
    marginBottom: 10,
    paddingVertical: 0,
  },
  statusPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusPillText: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
  },
  blocksContainer: {
    gap: 4,
  },
  blockRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 30,
  },
  quoteBlock: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    marginVertical: 2,
  },
  checkboxBtn: {
    paddingTop: 2,
    paddingRight: 8,
  },
  bulletMark: {
    paddingTop: 0,
    paddingRight: 8,
    fontFamily: FontFamily.bodyBold,
  },
  blockInput: {
    flex: 1,
    paddingVertical: 2,
    textAlignVertical: "top",
  },
  multilineBlockInput: {
    minHeight: 80,
  },
  formatDrawer: {
    borderTopWidth: 1,
  },
  formatDrawerContent: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  formatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },
  fmtBtn: {
    width: 36,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  fmtPill: {
    minWidth: 40,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  fmtPillText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 14,
  },
  vDivider: {
    width: 1,
    height: 20,
    marginHorizontal: 2,
  },
  swatchSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  swatchLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
    width: 66,
  },
  swatchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  controlPanel: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  controlGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ctrlBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveCtrl: {
    opacity: 0.35,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  moreSheet: {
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
  moreTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
    marginBottom: 12,
  },
  statsText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  moreList: {
    gap: 8,
  },
  moreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: Border.br_xs,
  },
  moreRowText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
});
