import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Pressable,
  BackHandler,
  TextStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Note,
  NoteFontSize,
  NoteFormat,
  TextAlign,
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

type BlockType = "text" | "checkbox" | "heading" | "bullet" | "quote";

interface EditorBlock {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
}

interface EditorSnapshot {
  title: string;
  blocks: EditorBlock[];
  format: NoteFormat;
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

function contentToBlocks(content: string): EditorBlock[] {
  if (!content) {
    return [{ id: makeBlockId(), type: "text", text: "" }];
  }
  const parsed = parseContentLines(content);
  if (parsed.length === 0) {
    return [{ id: makeBlockId(), type: "text", text: "" }];
  }
  return parsed.map((line) => ({
    id: makeBlockId(),
    type: line.type,
    text: line.text,
    checked: line.checked,
  }));
}

function blocksToContent(blocks: EditorBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === "checkbox") {
        return `${block.checked ? "- [x] " : "- [ ] "}${block.text}`;
      }
      if (block.type === "heading") {
        return `# ${block.text}`;
      }
      if (block.type === "bullet") {
        return `• ${block.text}`;
      }
      if (block.type === "quote") {
        return `> ${block.text}`;
      }
      return block.text;
    })
    .join("\n");
}

function cloneBlocks(blocks: EditorBlock[]): EditorBlock[] {
  return blocks.map((b) => ({ ...b }));
}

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
    () => contentToBlocks(initialNote?.content ?? ""),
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
  const [formatDrawerOpen, setFormatDrawerOpen] = useState(false);
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);

  // Undo / Redo history stacks
  const [undoStack, setUndoStack] = useState<EditorSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<EditorSnapshot[]>([]);
  const lastHistoryPushRef = useRef<number>(0);
  const inputRefs = useRef<Record<string, TextInput | null>>({});

  const initialSerializedRef = useRef(
    JSON.stringify({
      title: initialNote?.title ?? "",
      content: initialNote?.content ?? "",
      format: initialFormat,
      isPinned: initialNote?.isPinned ?? false,
      isSaved: initialNote?.isSaved ?? false,
      isLocked: initialNote?.isLocked ?? initialLocked,
      isArchived: initialNote?.isArchived ?? false,
    })
  );

  const currentContent = useMemo(() => blocksToContent(blocks), [blocks]);

  const isDirty = useMemo(() => {
    const currentSerialized = JSON.stringify({
      title,
      content: currentContent,
      format,
      isPinned,
      isSaved,
      isLocked,
      isArchived,
    });
    return currentSerialized !== initialSerializedRef.current;
  }, [
    title,
    currentContent,
    format,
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
      title: deriveNoteTitle(title, currentContent),
      content: currentContent,
      format,
      isPinned,
      isSaved,
      isLocked,
      isArchived,
    });
  }, [
    title,
    blocks,
    currentContent,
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
    () => blocks.find((b) => b.id === activeBlockId) ?? blocks[blocks.length - 1],
    [blocks, activeBlockId]
  );

  const focusBlock = (id: string) => {
    setActiveBlockId(id);
    setTimeout(() => {
      inputRefs.current[id]?.focus();
    }, 40);
  };

  const handleChangeBlockText = (id: string, text: string) => {
    pushHistory(false);
    // If pasted multiline text inside a normal text block, split into clean blocks
    if (text.includes("\n")) {
      const target = blocks.find((b) => b.id === id);
      if (target) {
        const parts = text.split("\n");
        const nextBlocks: EditorBlock[] = [];
        for (const blk of blocks) {
          if (blk.id !== id) {
            nextBlocks.push(blk);
            continue;
          }
          parts.forEach((part, idx) => {
            if (idx === 0) {
              nextBlocks.push({ ...blk, text: part });
            } else {
              const created: EditorBlock = {
                id: makeBlockId(),
                type:
                  blk.type === "checkbox" || blk.type === "bullet"
                    ? blk.type
                    : "text",
                text: part,
                checked: blk.type === "checkbox" ? false : undefined,
              };
              nextBlocks.push(created);
              if (idx === parts.length - 1) {
                focusBlock(created.id);
              }
            }
          });
        }
        setBlocks(nextBlocks);
        return;
      }
    }

    setBlocks((prev) =>
      prev.map((blk) => (blk.id === id ? { ...blk, text } : blk))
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

    // Pressing Enter on an empty special block reverts it to plain text
    if (current.type !== "text" && current.text.trim() === "") {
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

    // Figma spec: clicking checkbox again on a checkbox row removes it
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

    // If active line is empty or already a special block, convert in place;
    // otherwise insert a new row below when adding a checkbox or bullet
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

  const updateFormat = (patch: Partial<NoteFormat>) => {
    pushHistory(true);
    setFormat((prev) => ({ ...prev, ...patch }));
  };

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
    fontFamily:
      format.bold && format.italic
        ? FontFamily.bodyBoldItalic
        : format.bold
        ? FontFamily.bodyBold
        : format.italic
        ? FontFamily.bodyItalic
        : FontFamily.body,
    textDecorationLine:
      format.underline && format.strikethrough
        ? "underline line-through"
        : format.underline
        ? "underline"
        : format.strikethrough
        ? "line-through"
        : "none",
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

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: editorSurfaceBg }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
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
        keyboardShouldPersistTaps="handled"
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
          blurOnSubmit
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
                  <TouchableOpacity
                    onPress={() => handleToggleBlockCheckbox(block.id)}
                    style={styles.checkboxBtn}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <MaterialIcons
                      name={
                        isChecked ? "check-box" : "check-box-outline-blank"
                      }
                      size={22}
                      color={isChecked ? theme.accent : theme.textSecondary}
                    />
                  </TouchableOpacity>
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

                <TextInput
                  ref={(el) => {
                    inputRefs.current[block.id] = el;
                  }}
                  style={[
                    styles.blockInput,
                    baseInputStyle,
                    block.type === "heading" && {
                      fontFamily: FontFamily.bodyBold,
                      fontSize: bodyFontSize + 4,
                      lineHeight: bodyFontSize + 12,
                    },
                    block.type === "quote" && {
                      fontFamily: FontFamily.bodyItalic,
                      color: theme.textSecondary,
                    },
                    isChecked && {
                      color: theme.textSecondary,
                      textDecorationLine: "line-through",
                      opacity: 0.72,
                    },
                  ]}
                  placeholder={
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
                      : ""
                  }
                  placeholderTextColor={theme.textSecondary}
                  value={block.text}
                  onFocus={() => setActiveBlockId(block.id)}
                  onChangeText={(text) => handleChangeBlockText(block.id, text)}
                  onSubmitEditing={() => handleSubmitBlock(block.id)}
                  onKeyPress={({ nativeEvent }) =>
                    handleBlockKeyPress(block.id, nativeEvent.key)
                  }
                  multiline={block.type === "text"}
                  blurOnSubmit={block.type !== "text"}
                  autoFocus={!initialNote && index === 0}
                  returnKeyType={block.type === "text" ? "default" : "next"}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Extra Menu — Formatting Drawer (Figma #929:3303) */}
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
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formatDrawerContent}
          >
            {/* Row 1: Inline Text Style + Alignment */}
            <View style={styles.formatRow}>
              <TouchableOpacity
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: format.bold
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => updateFormat({ bold: !format.bold })}
              >
                <MaterialIcons
                  name="format-bold"
                  size={20}
                  color={format.bold ? theme.onAccent : theme.textHeading}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: format.italic
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => updateFormat({ italic: !format.italic })}
              >
                <MaterialIcons
                  name="format-italic"
                  size={20}
                  color={format.italic ? theme.onAccent : theme.textHeading}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: format.underline
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() => updateFormat({ underline: !format.underline })}
              >
                <MaterialIcons
                  name="format-underlined"
                  size={20}
                  color={format.underline ? theme.onAccent : theme.textHeading}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.fmtBtn,
                  {
                    backgroundColor: format.strikethrough
                      ? theme.accent
                      : theme.surface,
                  },
                ]}
                onPress={() =>
                  updateFormat({ strikethrough: !format.strikethrough })
                }
              >
                <MaterialIcons
                  name="strikethrough-s"
                  size={20}
                  color={
                    format.strikethrough ? theme.onAccent : theme.textHeading
                  }
                />
              </TouchableOpacity>

              <View
                style={[styles.vDivider, { backgroundColor: theme.divider }]}
              />

              {(["left", "center", "right"] as TextAlign[]).map((align) => {
                const active = (format.textAlign || "left") === align;
                return (
                  <TouchableOpacity
                    key={align}
                    style={[
                      styles.fmtBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                      },
                    ]}
                    onPress={() => updateFormat({ textAlign: align })}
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
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Row 2: Block Types + Size */}
            <View style={styles.formatRow}>
              <TouchableOpacity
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
              </TouchableOpacity>
              <TouchableOpacity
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
              </TouchableOpacity>
              <TouchableOpacity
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
              </TouchableOpacity>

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
                  <TouchableOpacity
                    key={sz.id}
                    style={[
                      styles.fmtBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                      },
                    ]}
                    onPress={() => updateFormat({ fontSize: sz.id })}
                  >
                    <Text
                      style={[
                        styles.fmtPillText,
                        { color: active ? theme.onAccent : theme.textHeading },
                      ]}
                    >
                      {sz.label}
                    </Text>
                  </TouchableOpacity>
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
                  const active = (format.textColor ?? null) === col.value;
                  return (
                    <TouchableOpacity
                      key={col.label}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: col.value ?? theme.textHeading,
                          borderColor: active ? theme.accent : theme.border,
                          borderWidth: active ? 2.5 : 1,
                        },
                      ]}
                      onPress={() => updateFormat({ textColor: col.value })}
                    >
                      {col.value === null && (
                        <MaterialIcons
                          name="format-color-reset"
                          size={13}
                          color={theme.bg}
                        />
                      )}
                    </TouchableOpacity>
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
                    <TouchableOpacity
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
                        updateFormat({
                          cardColor:
                            tint.label === "Default" ? null : tint.label,
                        })
                      }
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
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {/* Editor Control Panel above Keyboard (Figma > Notes Redactor) */}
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
          <TouchableOpacity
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
          </TouchableOpacity>

          <TouchableOpacity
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
          </TouchableOpacity>

          <TouchableOpacity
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
          </TouchableOpacity>
        </View>

        <View style={styles.controlGroup}>
          <TouchableOpacity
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
          </TouchableOpacity>

          <TouchableOpacity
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
          </TouchableOpacity>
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
  formatDrawer: {
    borderTopWidth: 1,
    maxHeight: 215,
  },
  formatDrawerContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  formatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  fmtBtn: {
    width: 38,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fmtPill: {
    minWidth: 42,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fmtPillText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 14,
  },
  vDivider: {
    width: 1,
    height: 22,
    marginHorizontal: 2,
  },
  swatchSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  swatchLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
    width: 68,
  },
  swatchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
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
