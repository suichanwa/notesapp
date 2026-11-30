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
  Image,
  Keyboard,
  TextStyle,
  useWindowDimensions,
  NativeSyntheticEvent,
  TextInputSelectionChangeEventData,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  DrawingStroke,
  Note,
  NoteAttachment,
  NoteFontSize,
  NoteFormat,
  NoteTableData,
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
import {
  looksLikeFormattedMarkdown,
  parseMarkdownToBlocks,
} from "../../util/markdownImport";
import {
  pickImagesFromGallery,
  takePhotoWithCamera,
} from "../../util/mediaStorage";
import { startVoiceDictation } from "../../util/speechDictation";
import { DrawingModal } from "./DrawingModal";
import { DrawingPreview } from "./DrawingPreview";
import { TableBlockView } from "./TableBlockView";

type BlockType = "text" | "checkbox" | "heading" | "bullet" | "quote" | "table";

interface EditorBlock {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
  spans: TextStyleRange[];
  table?: NoteTableData;
}

interface EditorSnapshot {
  title: string;
  blocks: EditorBlock[];
  format: NoteFormat;
  attachments: NoteAttachment[];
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
    attachments: NoteAttachment[];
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
  blockSpans?: Record<number, TextStyleRange[]>,
  blockTables?: Record<number, NoteTableData>
): EditorBlock[] {
  if (!content) {
    return [{ id: makeBlockId(), type: "text", text: "", spans: [] }];
  }
  const parsed = parseContentLines(content);
  if (parsed.length === 0) {
    return [{ id: makeBlockId(), type: "text", text: "", spans: [] }];
  }

  const blocks: EditorBlock[] = [];
  for (const line of parsed) {
    if (line.type === "table") {
      const storedTable = blockTables?.[line.index];
      if (storedTable) {
        blocks.push({
          id: makeBlockId(),
          type: "table",
          text: line.text,
          spans: [],
          table: {
            headers: [...storedTable.headers],
            rows: storedTable.rows.map((r) => [...r]),
          },
        });
        continue;
      }
    }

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
        type: line.type === "table" ? "text" : line.type,
        text: line.text,
        checked: line.checked,
        spans: normalizeSpans(lineSpans, line.text.length),
      });
    }
  }
  return blocks.length > 0
    ? blocks
    : [{ id: makeBlockId(), type: "text", text: "", spans: [] }];
}

function serializeBlocks(blocks: EditorBlock[]): {
  content: string;
  blockSpans: Record<number, TextStyleRange[]>;
  blockTables: Record<number, NoteTableData>;
} {
  const lines: string[] = [];
  const blockSpans: Record<number, TextStyleRange[]> = {};
  const blockTables: Record<number, NoteTableData> = {};

  for (const block of blocks) {
    if (block.type === "table" && block.table) {
      const lineIdx = lines.length;
      const summary = block.table.headers.filter(Boolean).join(" | ") || "Table";
      lines.push(`[table] ${summary}`);
      blockTables[lineIdx] = {
        headers: [...block.table.headers],
        rows: block.table.rows.map((r) => [...r]),
      };
      continue;
    }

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

  return { content: lines.join("\n"), blockSpans, blockTables };
}

function cloneBlocks(blocks: EditorBlock[]): EditorBlock[] {
  return blocks.map((b) => ({
    ...b,
    spans: b.spans.map((sp) => ({ ...sp })),
    table: b.table
      ? {
          headers: [...b.table.headers],
          rows: b.table.rows.map((r) => [...r]),
        }
      : undefined,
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

function extractInsertedSlice(oldText: string, newText: string): {
  prefix: string;
  inserted: string;
  suffix: string;
} {
  let prefixLen = 0;
  const minLen = Math.min(oldText.length, newText.length);
  while (prefixLen < minLen && oldText[prefixLen] === newText[prefixLen]) {
    prefixLen += 1;
  }
  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    oldText[oldText.length - 1 - suffixLen] ===
      newText[newText.length - 1 - suffixLen]
  ) {
    suffixLen += 1;
  }
  return {
    prefix: newText.slice(0, prefixLen),
    inserted: newText.slice(prefixLen, newText.length - suffixLen),
    suffix: newText.slice(newText.length - suffixLen),
  };
}

/**
 * Toolbar button that never steals focus from the active Android TextInput.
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
  const { width: windowWidth } = useWindowDimensions();
  const maxMediaWidth = Math.max(200, Math.min(windowWidth, 460) - 36);

  const initialBlocks = useMemo(
    () =>
      contentToBlocks(
        initialNote?.content ?? "",
        initialNote?.format?.blockSpans,
        initialNote?.format?.blockTables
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
  const [attachments, setAttachments] = useState<NoteAttachment[]>(
    initialNote?.attachments ?? []
  );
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
  const [mediaSheetVisible, setMediaSheetVisible] = useState(false);
  const [drawingModalVisible, setDrawingModalVisible] = useState(false);
  const [editingDrawing, setEditingDrawing] = useState<NoteAttachment | null>(
    null
  );
  const [lightboxImageUri, setLightboxImageUri] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Auto-scroll refs so keyboard never obscures active text
  const canvasScrollRef = useRef<ScrollView | null>(null);
  const canvasViewportHeightRef = useRef<number>(400);
  const scrollOffsetRef = useRef<number>(0);
  const blocksOriginYRef = useRef<number>(0);
  const blockLayoutMapRef = useRef<Record<string, { y: number; h: number }>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2100);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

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
      blockTables: initialNote?.format?.blockTables ?? {},
      attachments: initialNote?.attachments ?? [],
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
      blockTables: serialized.blockTables,
      attachments,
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
    attachments,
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
          attachments: [...attachments],
        },
      ]);
      setRedoStack([]);
    },
    [title, blocks, format, attachments]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      {
        title,
        blocks: cloneBlocks(blocks),
        format: { ...format },
        attachments: [...attachments],
      },
    ]);
    setUndoStack((prev) => prev.slice(0, -1));
    setTitle(previous.title);
    setBlocks(cloneBlocks(previous.blocks));
    setFormat({ ...previous.format });
    setAttachments([...previous.attachments]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      {
        title,
        blocks: cloneBlocks(blocks),
        format: { ...format },
        attachments: [...attachments],
      },
    ]);
    setRedoStack((prev) => prev.slice(0, -1));
    setTitle(next.title);
    setBlocks(cloneBlocks(next.blocks));
    setFormat({ ...next.format });
    setAttachments([...next.attachments]);
  };

  const handleSavePress = useCallback(() => {
    const hasContent =
      title.trim().length > 0 ||
      attachments.length > 0 ||
      blocks.some(
        (b) =>
          b.text.trim().length > 0 ||
          b.type === "checkbox" ||
          b.type === "table"
      );

    if (!hasContent) {
      Alert.alert(
        "Empty Note",
        "Write something, add media, or draw a sketch before saving.",
        [
          { text: "Keep Editing", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: onCancel },
        ]
      );
      return;
    }

    let derivedTitle = deriveNoteTitle(title, serialized.content);
    if (derivedTitle === "Untitled" && attachments.length > 0) {
      derivedTitle =
        attachments[0].type === "drawing" ? "Sketch Note" : "Photo Note";
    }

    onSave({
      title: derivedTitle,
      content: serialized.content,
      format: {
        ...format,
        blockSpans: serialized.blockSpans,
        blockTables:
          Object.keys(serialized.blockTables).length > 0
            ? serialized.blockTables
            : undefined,
      },
      attachments,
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
    attachments,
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

  const ensureBlockVisible = useCallback((blockId: string) => {
    const layout = blockLayoutMapRef.current[blockId];
    if (!layout || !canvasScrollRef.current) return;
    const viewportH = canvasViewportHeightRef.current;
    if (viewportH <= 0) return;

    const absTop = blocksOriginYRef.current + layout.y;
    const absBottom = absTop + Math.max(layout.h, 36);
    const visibleTop = scrollOffsetRef.current;
    const visibleBottom = visibleTop + viewportH - 32;

    if (absBottom > visibleBottom) {
      const targetY = Math.max(0, absBottom - viewportH + 72);
      canvasScrollRef.current.scrollTo({ y: targetY, animated: true });
    } else if (absTop < visibleTop + 16) {
      const targetY = Math.max(0, absTop - 24);
      canvasScrollRef.current.scrollTo({ y: targetY, animated: true });
    }
  }, []);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates?.height ?? 260);
      setTimeout(() => {
        ensureBlockVisible(activeBlockId);
      }, 90);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [activeBlockId, ensureBlockVisible]);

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

  /**
   * Automatically detect & import pasted formatted text from ChatGPT / Markdown / Notion.
   */
  const handleChangeBlockText = (id: string, nextText: string) => {
    const target = blocks.find((b) => b.id === id);
    if (!target) return;

    const growth = nextText.length - target.text.length;
    if (growth >= 6) {
      const { prefix, inserted, suffix } = extractInsertedSlice(
        target.text,
        nextText
      );
      if (looksLikeFormattedMarkdown(inserted)) {
        pushHistory(true);
        const imported = parseMarkdownToBlocks(inserted).map((b) => ({
          id: makeBlockId(),
          type: b.type,
          text: b.text,
          checked: b.checked,
          spans: b.spans,
          table: b.table,
        }));

        const replacement: EditorBlock[] = [];
        if (prefix.trim().length > 0) {
          replacement.push({
            id: target.id,
            type: target.type,
            text: prefix.trimEnd(),
            checked: target.checked,
            spans: normalizeSpans(target.spans, prefix.trimEnd().length),
          });
        }
        replacement.push(...imported);
        if (suffix.trim().length > 0) {
          replacement.push({
            id: makeBlockId(),
            type: "text",
            text: suffix.trimStart(),
            spans: [],
          });
        }
        // Always ensure a trailing text block after a table so user can continue typing
        const lastRep = replacement[replacement.length - 1];
        if (lastRep && lastRep.type === "table") {
          replacement.push({
            id: makeBlockId(),
            type: "text",
            text: "",
            spans: [],
          });
        }

        setBlocks((prev) => {
          const idx = prev.findIndex((b) => b.id === id);
          if (idx === -1) return prev;
          const next = [...prev];
          next.splice(idx, 1, ...replacement);
          return next;
        });
        return;
      }
    }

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

  /**
   * Manually convert raw Markdown already inside the note into rich formatted blocks.
   */
  const handleFormatExistingMarkdown = () => {
    pushHistory(true);
    const nextBlocks: EditorBlock[] = [];
    for (const blk of blocks) {
      if (blk.type === "table") {
        nextBlocks.push(blk);
        continue;
      }
      if (blk.type === "text" && looksLikeFormattedMarkdown(blk.text)) {
        const parsed = parseMarkdownToBlocks(blk.text);
        for (const item of parsed) {
          nextBlocks.push({
            id: makeBlockId(),
            type: item.type,
            text: item.text,
            checked: item.checked,
            spans: item.spans,
            table: item.table,
          });
        }
      } else {
        nextBlocks.push(blk);
      }
    }
    const last = nextBlocks[nextBlocks.length - 1];
    if (last && last.type === "table") {
      nextBlocks.push({ id: makeBlockId(), type: "text", text: "", spans: [] });
    }
    setBlocks(nextBlocks);
    setMoreMenuVisible(false);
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

    if (current.type === "text" || current.type === "table") return;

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

    if (current.text === "" && current.type !== "table") {
      pushHistory(true);
      if (current.type !== "text") {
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
        if (prevBlock.type !== "table") {
          focusBlock(prevBlock.id);
        }
      }
    }
  };

  const handleToggleBlockType = (targetType: Exclude<BlockType, "table">) => {
    pushHistory(true);
    const current = activeBlock;
    if (!current || current.type === "table") return;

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

  const handleToggleInlineStyle = (
    key: "bold" | "italic" | "underline" | "strikethrough"
  ) => {
    const sel = getEffectiveSelection();
    const targetBlock = blocks.find((b) => b.id === sel.blockId) ?? activeBlock;

    if (
      targetBlock &&
      targetBlock.type !== "table" &&
      sel.blockId === targetBlock.id &&
      sel.end > sel.start
    ) {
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

      const preserved = { start: sel.start, end: sel.end };
      requestAnimationFrame(() => {
        const ref = inputRefs.current[targetBlock.id];
        if (ref && Platform.OS !== "web") {
          ref.setNativeProps({ selection: preserved });
        }
      });
      return;
    }

    setTypingStyle((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectTextColor = (colorValue: string | null) => {
    const sel = getEffectiveSelection();
    const targetBlock = blocks.find((b) => b.id === sel.blockId) ?? activeBlock;

    if (
      targetBlock &&
      targetBlock.type !== "table" &&
      sel.blockId === targetBlock.id &&
      sel.end > sel.start
    ) {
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

  // Media, Voice Dictation & Copy All Handlers
  const handleAddGalleryPhotos = async () => {
    setMediaSheetVisible(false);
    const picked = await pickImagesFromGallery();
    if (picked.length > 0) {
      pushHistory(true);
      setAttachments((prev) => [...prev, ...picked]);
      showToast(
        picked.length === 1
          ? "1 photo added"
          : `${picked.length} photos added`
      );
    }
  };

  const handleVoiceDictation = async () => {
    if (isDictating) return;
    setIsDictating(true);
    try {
      const spoken = await startVoiceDictation("Speak your note...");
      if (!spoken) return;

      pushHistory(true);
      const sel = selectionRef.current;
      const target =
        blocks.find((b) => b.id === activeBlockId && b.type !== "table") ??
        blocks.find((b) => b.type !== "table");

      if (!target) {
        setBlocks((prev) => [
          ...prev,
          { id: makeBlockId(), type: "text", text: spoken, spans: [] },
        ]);
        showToast("Voice note inserted");
        return;
      }

      const insertAt =
        sel.blockId === target.id &&
        sel.start >= 0 &&
        sel.end <= target.text.length
          ? { start: sel.start, end: sel.end }
          : { start: target.text.length, end: target.text.length };

      const before = target.text.slice(0, insertAt.start);
      const after = target.text.slice(insertAt.end);
      const needLeadingSpace = before.length > 0 && !/[\s\n]$/.test(before);
      const needTrailingSpace = after.length > 0 && !/^[\s\n]/.test(after);
      const inserted = `${needLeadingSpace ? " " : ""}${spoken}${
        needTrailingSpace ? " " : ""
      }`;
      const nextText = `${before}${inserted}${after}`;

      setBlocks((prev) =>
        prev.map((blk) => {
          if (blk.id !== target.id) return blk;
          return {
            ...blk,
            text: nextText,
            spans: adjustSpansForTextChange(
              blk.text,
              nextText,
              blk.spans,
              typingStyle
            ),
          };
        })
      );
      showToast("Dictated text added");
    } finally {
      setIsDictating(false);
    }
  };

  const handleCopyAll = async () => {
    setMoreMenuVisible(false);
    const parts: string[] = [];
    if (title.trim()) {
      parts.push(title.trim());
    }
    for (const blk of blocks) {
      if (blk.type === "table" && blk.table) {
        const headerLine = `| ${blk.table.headers.join(" | ")} |`;
        const sepLine = `| ${blk.table.headers.map(() => "---").join(" | ")} |`;
        const rowLines = blk.table.rows.map((r) => `| ${r.join(" | ")} |`);
        parts.push([headerLine, sepLine, ...rowLines].join("\n"));
      } else if (blk.type === "checkbox") {
        parts.push(`${blk.checked ? "- [x] " : "- [ ] "}${blk.text}`);
      } else if (blk.type === "bullet") {
        parts.push(`• ${blk.text}`);
      } else if (blk.type === "quote") {
        parts.push(`> ${blk.text}`);
      } else if (blk.text.trim().length > 0) {
        parts.push(blk.text);
      }
    }
    const fullText = parts.join("\n\n").trim();
    if (!fullText) {
      showToast("Nothing to copy");
      return;
    }
    try {
      await Clipboard.setStringAsync(fullText);
      showToast("Copied all to clipboard");
    } catch {
      Alert.alert("Copy Failed", "Could not copy note text to clipboard.");
    }
  };

  const handleTakePhoto = async () => {
    setMediaSheetVisible(false);
    const attachment = await takePhotoWithCamera();
    if (attachment) {
      pushHistory(true);
      setAttachments((prev) => [...prev, attachment]);
    }
  };

  const handleOpenNewDrawing = () => {
    setMediaSheetVisible(false);
    setEditingDrawing(null);
    setDrawingModalVisible(true);
  };

  const handleSaveDrawing = (payload: {
    strokes: DrawingStroke[];
    canvasWidth: number;
    canvasHeight: number;
  }) => {
    pushHistory(true);
    if (editingDrawing) {
      setAttachments((prev) =>
        prev.map((att) =>
          att.id === editingDrawing.id
            ? {
                ...att,
                strokes: payload.strokes,
                canvasWidth: payload.canvasWidth,
                canvasHeight: payload.canvasHeight,
              }
            : att
        )
      );
    } else {
      const next: NoteAttachment = {
        id: `draw_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        type: "drawing",
        strokes: payload.strokes,
        canvasWidth: payload.canvasWidth,
        canvasHeight: payload.canvasHeight,
        createdAt: new Date().toISOString(),
      };
      setAttachments((prev) => [...prev, next]);
    }
    setEditingDrawing(null);
    setDrawingModalVisible(false);
  };

  const handleRemoveAttachment = (id: string) => {
    pushHistory(true);
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const hasActiveRangeSelection =
    Boolean(activeBlock) &&
    activeBlock?.type !== "table" &&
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
        ref={canvasScrollRef}
        style={styles.canvas}
        contentContainerStyle={[
          styles.canvasContent,
          { paddingBottom: keyboardHeight > 0 ? 140 : 80 },
        ]}
        onLayout={(e) => {
          canvasViewportHeightRef.current = e.nativeEvent.layout.height;
        }}
        onScroll={(e) => {
          scrollOffsetRef.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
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
            if (blocks[0] && blocks[0].type !== "table") {
              focusBlock(blocks[0].id);
            }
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

        <View
          style={styles.blocksContainer}
          onLayout={(e) => {
            blocksOriginYRef.current = e.nativeEvent.layout.y;
          }}
        >
          {blocks.map((block, index) => {
            if (block.type === "table" && block.table) {
              return (
                <TableBlockView
                  key={block.id}
                  table={block.table}
                  onChange={(nextTable) => {
                    pushHistory(false);
                    setBlocks((prev) =>
                      prev.map((b) =>
                        b.id === block.id ? { ...b, table: nextTable } : b
                      )
                    );
                  }}
                  onRemove={() => {
                    pushHistory(true);
                    setBlocks((prev) => {
                      const filtered = prev.filter((b) => b.id !== block.id);
                      return filtered.length > 0
                        ? filtered
                        : [
                            {
                              id: makeBlockId(),
                              type: "text",
                              text: "",
                              spans: [],
                            },
                          ];
                    });
                  }}
                />
              );
            }

            const isChecked = block.type === "checkbox" && Boolean(block.checked);
            const isPlainText = block.type === "text";
            const usePlainValueInput =
              Platform.OS === "web" || block.type === "checkbox";

            const commonProps = {
              ref: (el: TextInput | null) => {
                inputRefs.current[block.id] = el;
              },
              style: [
                styles.blockInput,
                baseInputStyle,
                isPlainText && blocks.length === 1 && styles.multilineBlockInput,
                block.type === "heading" && {
                  fontFamily: FontFamily.bodyBold,
                  fontSize: bodyFontSize + 4,
                  lineHeight: bodyFontSize + 12,
                  marginTop: index > 0 ? 8 : 0,
                  marginBottom: 2,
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
                block.type === "checkbox" && {
                  color: isChecked
                    ? theme.textSecondary
                    : format.textColor || theme.textHeading,
                  textDecorationLine: (isChecked
                    ? "line-through"
                    : "none") as TextStyle["textDecorationLine"],
                  opacity: isChecked ? 0.68 : 1,
                },
              ],
              placeholder:
                index === 0 && blocks.length === 1 && attachments.length === 0
                  ? "Start typing or paste formatted text..."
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
              onFocus: () => {
                setActiveBlockId(block.id);
                setTimeout(() => ensureBlockVisible(block.id), 120);
              },
              onContentSizeChange: () => {
                if (activeBlockId === block.id && keyboardHeight > 0) {
                  ensureBlockVisible(block.id);
                }
              },
              onSelectionChange: (
                e: NativeSyntheticEvent<TextInputSelectionChangeEventData>
              ) => handleSelectionChange(block.id, e),
              onChangeText: (text: string) =>
                handleChangeBlockText(block.id, text),
              onSubmitEditing: isPlainText
                ? undefined
                : () => handleSubmitBlock(block.id),
              onKeyPress: ({
                nativeEvent,
              }: {
                nativeEvent: { key: string };
              }) => handleBlockKeyPress(block.id, nativeEvent.key),
              multiline: true,
              scrollEnabled: false,
              submitBehavior: (isPlainText ? "newline" : "submit") as
                | "newline"
                | "submit",
              autoFocus: !initialNote && index === 0,
              returnKeyType: (isPlainText ? "default" : "next") as
                | "default"
                | "next",
              selectionColor: theme.accent,
            };

            return (
              <View
                key={block.id}
                onLayout={(e) => {
                  blockLayoutMapRef.current[block.id] = {
                    y: e.nativeEvent.layout.y,
                    h: e.nativeEvent.layout.height,
                  };
                }}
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

                {usePlainValueInput ? (
                  <TextInput
                    key={`${block.id}-plain`}
                    {...commonProps}
                    value={block.text}
                  />
                ) : (
                  <TextInput key={`${block.id}-rich`} {...commonProps}>
                    {renderBlockChildren(block, false)}
                  </TextInput>
                )}
              </View>
            );
          })}
        </View>

        {/* Media & Drawing Attachments */}
        {attachments.length > 0 && (
          <View style={styles.attachmentsSection}>
            {attachments.map((att) => {
              const ratio =
                att.aspectRatio && att.aspectRatio > 0 ? att.aspectRatio : 4 / 3;
              const maxImgH = 360;
              const naturalH = maxMediaWidth / ratio;
              const imgW =
                naturalH > maxImgH
                  ? Math.round(maxImgH * ratio)
                  : Math.round(maxMediaWidth);
              const imgH =
                naturalH > maxImgH ? maxImgH : Math.round(naturalH);

              if (att.type === "image" && att.uri) {
                return (
                  <View
                    key={att.id}
                    style={[
                      styles.imageAttachmentWrap,
                      { width: imgW, height: imgH },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.92}
                      onPress={() => setLightboxImageUri(att.uri ?? null)}
                    >
                      <Image
                        source={{ uri: att.uri }}
                        style={{
                          width: imgW,
                          height: imgH,
                          borderRadius: Border.br_xs,
                        }}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.removeAttBtn,
                        { backgroundColor: "rgba(0,0,0,0.68)" },
                      ]}
                      onPress={() => handleRemoveAttachment(att.id)}
                      accessibilityLabel="Remove attachment"
                    >
                      <MaterialIcons name="close" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                );
              }

              if (att.type === "drawing" && att.strokes) {
                return (
                  <View
                    key={att.id}
                    style={[
                      styles.attachmentCard,
                      {
                        backgroundColor: "transparent",
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setEditingDrawing(att);
                        setDrawingModalVisible(true);
                      }}
                    >
                      <DrawingPreview
                        strokes={att.strokes}
                        canvasWidth={att.canvasWidth}
                        canvasHeight={att.canvasHeight}
                        height={190}
                      />
                      <View
                        style={[
                          styles.editSketchBadge,
                          { backgroundColor: theme.surfaceElevated },
                        ]}
                      >
                        <MaterialIcons
                          name="edit"
                          size={12}
                          color={theme.textHeading}
                        />
                        <Text
                          style={[
                            styles.editSketchText,
                            { color: theme.textHeading },
                          ]}
                        >
                          Tap to edit sketch
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.removeAttBtn,
                        { backgroundColor: "rgba(0,0,0,0.68)" },
                      ]}
                      onPress={() => handleRemoveAttachment(att.id)}
                      accessibilityLabel="Remove attachment"
                    >
                      <MaterialIcons name="close" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                );
              }

              return null;
            })}
          </View>
        )}
      </ScrollView>

      {/* Extra Menu — Formatting Drawer */}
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

          <ToolbarButton
            style={styles.ctrlBtn}
            onPress={() => setMediaSheetVisible(true)}
            accessibilityLabel="Add media"
          >
            <MaterialIcons
              name="add-photo-alternate"
              size={22}
              color={theme.textHeading}
            />
          </ToolbarButton>

          <ToolbarButton
            style={styles.ctrlBtn}
            onPress={handleOpenNewDrawing}
            accessibilityLabel="Draw sketch"
          >
            <MaterialIcons name="draw" size={22} color={theme.textHeading} />
          </ToolbarButton>

          <ToolbarButton
            style={[
              styles.ctrlBtn,
              isDictating && { backgroundColor: theme.accentSoft },
            ]}
            onPress={handleVoiceDictation}
            accessibilityLabel="Voice dictation"
          >
            <MaterialIcons
              name={isDictating ? "mic" : "mic-none"}
              size={22}
              color={isDictating ? theme.accent : theme.textHeading}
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

      {/* Media Picker Sheet */}
      <Modal
        visible={mediaSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMediaSheetVisible(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setMediaSheetVisible(false)}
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
              Insert Media
            </Text>
            <View style={styles.moreList}>
              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={handleAddGalleryPhotos}
              >
                <MaterialIcons
                  name="photo-library"
                  size={21}
                  color={theme.accent}
                />
                <Text
                  style={[styles.moreRowText, { color: theme.textHeading }]}
                >
                  Choose Photos from Gallery
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={handleTakePhoto}
              >
                <MaterialIcons
                  name="photo-camera"
                  size={21}
                  color={theme.accent}
                />
                <Text
                  style={[styles.moreRowText, { color: theme.textHeading }]}
                >
                  Take Photo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={handleOpenNewDrawing}
              >
                <MaterialIcons name="draw" size={21} color={theme.accent} />
                <Text
                  style={[styles.moreRowText, { color: theme.textHeading }]}
                >
                  Draw Sketch
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Fullscreen Drawing Studio */}
      <DrawingModal
        visible={drawingModalVisible}
        initialStrokes={editingDrawing?.strokes ?? []}
        onSave={handleSaveDrawing}
        onClose={() => {
          setEditingDrawing(null);
          setDrawingModalVisible(false);
        }}
      />

      {/* Fullscreen Photo Lightbox */}
      <Modal
        visible={Boolean(lightboxImageUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxImageUri(null)}
      >
        <Pressable
          style={styles.lightboxBackdrop}
          onPress={() => setLightboxImageUri(null)}
        >
          <TouchableOpacity
            style={[
              styles.lightboxClose,
              { top: Math.max(insets.top, 16) + 8 },
            ]}
            onPress={() => setLightboxImageUri(null)}
          >
            <MaterialIcons name="close" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          {lightboxImageUri && (
            <Image
              source={{ uri: lightboxImageUri }}
              style={styles.lightboxImage}
              resizeMode="contain"
            />
          )}
        </Pressable>
      </Modal>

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
                {attachments.length > 0
                  ? ` · ${attachments.length} media`
                  : ""}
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
                onPress={handleCopyAll}
              >
                <MaterialIcons
                  name="content-copy"
                  size={20}
                  color={theme.accent}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  Copy All
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moreRow, { backgroundColor: theme.surface }]}
                onPress={handleFormatExistingMarkdown}
              >
                <MaterialIcons
                  name="auto-awesome"
                  size={20}
                  color={theme.accent}
                />
                <Text style={[styles.moreRowText, { color: theme.textHeading }]}>
                  Format Pasted Markdown
                </Text>
              </TouchableOpacity>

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
      {/* Toast Feedback */}
      {toastMessage && (
        <View
          pointerEvents="none"
          style={[
            styles.toastPill,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.accent,
            },
          ]}
        >
          <MaterialIcons name="check-circle" size={16} color={theme.accent} />
          <Text style={[styles.toastText, { color: theme.textHeading }]}>
            {toastMessage}
          </Text>
        </View>
      )}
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
    minHeight: 54,
  },
  attachmentsSection: {
    marginTop: 16,
    gap: 12,
  },
  attachmentCard: {
    borderRadius: Border.br_xs,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  imageAttachmentWrap: {
    alignSelf: "center",
    borderRadius: Border.br_xs,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "transparent",
  },
  editSketchBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    opacity: 0.9,
  },
  editSketchText: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
  },
  removeAttBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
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
    paddingHorizontal: 10,
    paddingTop: 6,
  },
  controlGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ctrlBtn: {
    width: 38,
    height: 38,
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
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.94)",
    justifyContent: "center",
    alignItems: "center",
  },
  lightboxClose: {
    position: "absolute",
    right: 18,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  lightboxImage: {
    width: "94%",
    height: "80%",
  },
  toastPill: {
    position: "absolute",
    bottom: 66,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 6,
  },
  toastText: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
  },
});
