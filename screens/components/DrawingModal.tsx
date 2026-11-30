import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  PanResponder,
  LayoutChangeEvent,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DrawingStroke } from "../../types/app";
import { Border, FontFamily, FontSize, hexToRgb } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

const DRAWING_PALETTE_STORAGE_KEY = "@notesapp_drawing_palette_v1";

interface DrawingModalProps {
  visible: boolean;
  initialStrokes?: DrawingStroke[];
  onSave: (payload: {
    strokes: DrawingStroke[];
    canvasWidth: number;
    canvasHeight: number;
  }) => void;
  onClose: () => void;
}

interface CachedStroke extends DrawingStroke {
  d: string;
}

interface DrawingPalettePreset {
  id: string;
  name: string;
  colors: string[];
}

const PRESET_PALETTES: DrawingPalettePreset[] = [
  {
    id: "classic",
    name: "Classic",
    colors: [
      "#FFFFFF",
      "#141414",
      "#E2340D",
      "#F97316",
      "#EAB308",
      "#22C55E",
      "#1D9BF0",
      "#A855F7",
    ],
  },
  {
    id: "pastel",
    name: "Pastel",
    colors: [
      "#FDE2E4",
      "#FAD2E1",
      "#FFF1E6",
      "#E2ECE9",
      "#BEE1E6",
      "#DFE7FD",
      "#CDDAFD",
      "#D8BBFF",
    ],
  },
  {
    id: "neon",
    name: "Neon",
    colors: [
      "#FF0055",
      "#FF6B00",
      "#FFE600",
      "#39FF14",
      "#00F5D4",
      "#00BBF9",
      "#9B5DE5",
      "#F15BB5",
    ],
  },
  {
    id: "earth",
    name: "Earth",
    colors: [
      "#F5EFE6",
      "#E0C097",
      "#D4A373",
      "#B08968",
      "#7F5539",
      "#606C38",
      "#3D5A80",
      "#293241",
    ],
  },
  {
    id: "mono",
    name: "Mono",
    colors: [
      "#FFFFFF",
      "#D4D4D4",
      "#A3A3A3",
      "#737373",
      "#525252",
      "#3B3B3B",
      "#262626",
      "#0A0A0A",
    ],
  },
];

const PICKER_COLOR_GRID = [
  "#FFFFFF", "#E5E5E5", "#A3A3A3", "#525252", "#262626", "#000000",
  "#EF4444", "#F97316", "#F59E0B", "#EAB308", "#84CC16", "#22C55E",
  "#10B981", "#14B8A6", "#06B6D4", "#0EA5E9", "#3B82F6", "#6366F1",
  "#8B5CF6", "#A855F7", "#D946EF", "#EC4899", "#F43F5E", "#7F5539",
];

const DEFAULT_CUSTOM_COLORS = [
  "#FFFFFF",
  "#FF3B30",
  "#FF9500",
  "#FFCC00",
  "#34C759",
  "#00C7BE",
  "#007AFF",
  "#AF52DE",
];

const STROKE_WIDTHS = [
  { label: "Thin", value: 2.5 },
  { label: "Medium", value: 5 },
  { label: "Thick", value: 10 },
];

const MIN_POINT_DIST_SQ = 6.25;

export function pointsToSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.5).toFixed(1)} ${(p.y + 0.5).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

const CompletedStrokesLayer = React.memo<{ strokes: CachedStroke[] }>(
  ({ strokes }) => (
    <>
      {strokes.map((st, idx) => (
        <Path
          key={idx}
          d={st.d}
          stroke={st.color}
          strokeWidth={st.width}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  )
);

export const DrawingModal: React.FC<DrawingModalProps> = ({
  visible,
  initialStrokes = [],
  onSave,
  onClose,
}) => {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const canvasBg = isDark ? "#121010" : "#FFFFFF";
  const defaultInk = isDark ? "#FFFFFF" : "#141414";

  const [strokes, setStrokes] = useState<CachedStroke[]>(() =>
    initialStrokes.map((s) => ({ ...s, d: pointsToSvgPath(s.points) }))
  );
  const [redoStrokes, setRedoStrokes] = useState<CachedStroke[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [webActivePath, setWebActivePath] = useState<{
    d: string;
    color: string;
    width: number;
  } | null>(null);

  // Palette state (persisted in AsyncStorage)
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>("classic");
  const [customColors, setCustomColors] = useState<string[]>(
    DEFAULT_CUSTOM_COLORS
  );
  const [paletteModalVisible, setPaletteModalVisible] = useState(false);
  const [editingSlotIdx, setEditingSlotIdx] = useState<number>(0);
  const [hexInput, setHexInput] = useState<string>("#FF3B30");

  const [penColor, setPenColor] = useState<string>(defaultInk);
  const [strokeWidth, setStrokeWidth] = useState<number>(5);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  const activePaletteColors = useMemo(() => {
    if (selectedPaletteId === "custom") return customColors;
    const found = PRESET_PALETTES.find((p) => p.id === selectedPaletteId);
    return found ? found.colors : PRESET_PALETTES[0].colors;
  }, [selectedPaletteId, customColors]);

  useEffect(() => {
    AsyncStorage.getItem(DRAWING_PALETTE_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.selectedPaletteId === "string") {
          setSelectedPaletteId(parsed.selectedPaletteId);
        }
        if (
          Array.isArray(parsed.customColors) &&
          parsed.customColors.length === 8
        ) {
          setCustomColors(parsed.customColors);
        }
      })
      .catch(() => {});
  }, []);

  const persistPalette = (nextId: string, nextCustom: string[]) => {
    AsyncStorage.setItem(
      DRAWING_PALETTE_STORAGE_KEY,
      JSON.stringify({
        selectedPaletteId: nextId,
        customColors: nextCustom,
      })
    ).catch(() => {});
  };

  const handleSelectPalette = (id: string) => {
    setSelectedPaletteId(id);
    persistPalette(id, customColors);
    const colors =
      id === "custom"
        ? customColors
        : PRESET_PALETTES.find((p) => p.id === id)?.colors ??
          PRESET_PALETTES[0].colors;
    if (colors.length > 0 && !colors.includes(penColor)) {
      setIsEraser(false);
      setPenColor(colors[0]);
    }
  };

  const handleSetCustomSlotColor = (colorHex: string) => {
    const clean = colorHex.trim().startsWith("#")
      ? colorHex.trim().toUpperCase()
      : `#${colorHex.trim().toUpperCase()}`;
    if (!hexToRgb(clean)) return;
    const next = customColors.map((c, idx) =>
      idx === editingSlotIdx ? clean : c
    );
    setCustomColors(next);
    setSelectedPaletteId("custom");
    setHexInput(clean);
    setIsEraser(false);
    setPenColor(clean);
    persistPalette("custom", next);
  };

  const canvasSizeRef = useRef({ width: 360, height: 480 });
  const activePathRef = useRef<Path | null>(null);
  const activePointsRef = useRef<{ x: number; y: number }[]>([]);
  const activePathDRef = useRef<string>("");
  const activeColorRef = useRef<string>(defaultInk);
  const activeWidthRef = useRef<number>(5);
  const rafPendingRef = useRef<boolean>(false);

  const penColorRef = useRef(penColor);
  const strokeWidthRef = useRef(strokeWidth);
  const isEraserRef = useRef(isEraser);
  const canvasBgRef = useRef(canvasBg);

  penColorRef.current = penColor;
  strokeWidthRef.current = strokeWidth;
  isEraserRef.current = isEraser;
  canvasBgRef.current = canvasBg;

  useEffect(() => {
    if (visible) {
      setStrokes(
        initialStrokes.map((s) => ({ ...s, d: pointsToSvgPath(s.points) }))
      );
      setRedoStrokes([]);
      setIsDrawing(false);
      setWebActivePath(null);
      activePointsRef.current = [];
      activePathDRef.current = "";
      activePathRef.current?.setNativeProps?.({ d: "" });
      setPenColor(
        activePaletteColors.includes(defaultInk)
          ? defaultInk
          : activePaletteColors[0] ?? defaultInk
      );
      setIsEraser(false);
    }
  }, [visible, initialStrokes, isDark]);

  const flushActivePath = () => {
    if (Platform.OS !== "web") {
      activePathRef.current?.setNativeProps?.({
        d: activePathDRef.current,
        stroke: activeColorRef.current,
        strokeWidth: activeWidthRef.current,
      });
    } else if (!rafPendingRef.current) {
      rafPendingRef.current = true;
      requestAnimationFrame(() => {
        rafPendingRef.current = false;
        if (activePathDRef.current) {
          setWebActivePath({
            d: activePathDRef.current,
            color: activeColorRef.current,
            width: activeWidthRef.current,
          });
        }
      });
    }
  };

  const finishStroke = () => {
    const pts = activePointsRef.current;
    const rawD = activePathDRef.current;
    const color = activeColorRef.current;
    const width = activeWidthRef.current;

    activePointsRef.current = [];
    activePathDRef.current = "";
    activePathRef.current?.setNativeProps?.({ d: "" });
    setWebActivePath(null);
    setIsDrawing(false);

    if (pts.length > 0) {
      const last = pts[pts.length - 1];
      const finalD =
        pts.length === 1
          ? rawD
          : `${rawD} L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
      setStrokes((prev) => [...prev, { points: pts, color, width, d: finalD }]);
      setRedoStrokes([]);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const x = Math.round(locationX * 10) / 10;
          const y = Math.round(locationY * 10) / 10;
          const color = isEraserRef.current
            ? canvasBgRef.current
            : penColorRef.current;
          const width = isEraserRef.current
            ? strokeWidthRef.current * 2.5
            : strokeWidthRef.current;

          activeColorRef.current = color;
          activeWidthRef.current = width;
          activePointsRef.current = [{ x, y }];
          activePathDRef.current = `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + 0.5).toFixed(1)} ${(y + 0.5).toFixed(1)}`;
          setIsDrawing(true);
          flushActivePath();
        },
        onPanResponderMove: (evt) => {
          const pts = activePointsRef.current;
          if (pts.length === 0) return;

          const { locationX, locationY } = evt.nativeEvent;
          const prev = pts[pts.length - 1];
          const dx = locationX - prev.x;
          const dy = locationY - prev.y;
          if (dx * dx + dy * dy < MIN_POINT_DIST_SQ) {
            return;
          }

          const x = Math.round(locationX * 10) / 10;
          const y = Math.round(locationY * 10) / 10;

          if (pts.length === 1) {
            const midX = (prev.x + x) / 2;
            const midY = (prev.y + y) / 2;
            activePathDRef.current = `M ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
          } else {
            const midX = (prev.x + x) / 2;
            const midY = (prev.y + y) / 2;
            activePathDRef.current += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
          }

          pts.push({ x, y });
          flushActivePath();
        },
        onPanResponderRelease: finishStroke,
        onPanResponderTerminate: finishStroke,
      }),
    []
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      canvasSizeRef.current = { width, height };
    }
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    setStrokes((prev) => prev.slice(0, -1));
    setRedoStrokes((prev) => [...prev, last]);
  };

  const handleRedo = () => {
    if (redoStrokes.length === 0) return;
    const restored = redoStrokes[redoStrokes.length - 1];
    setRedoStrokes((prev) => prev.slice(0, -1));
    setStrokes((prev) => [...prev, restored]);
  };

  const handleClear = () => {
    setStrokes([]);
    setRedoStrokes([]);
  };

  const handleDone = () => {
    if (strokes.length === 0) {
      onClose();
      return;
    }
    onSave({
      strokes: strokes.map(({ points, color, width }) => ({
        points,
        color,
        width,
      })),
      canvasWidth: canvasSizeRef.current.width,
      canvasHeight: canvasSizeRef.current.height,
    });
  };

  const isHexValid = Boolean(hexToRgb(hexInput));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: Math.max(insets.top, 10) + 4,
              borderBottomColor: theme.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={styles.iconBtn}
            accessibilityLabel="Close drawing"
          >
            <MaterialIcons name="close" size={24} color={theme.textHeading} />
          </TouchableOpacity>

          <Text style={[styles.title, { color: theme.textHeading }]}>
            Sketch
          </Text>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={handleUndo}
              disabled={strokes.length === 0}
              style={[
                styles.iconBtn,
                strokes.length === 0 && styles.disabledBtn,
              ]}
              accessibilityLabel="Undo stroke"
            >
              <MaterialIcons name="undo" size={22} color={theme.textHeading} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRedo}
              disabled={redoStrokes.length === 0}
              style={[
                styles.iconBtn,
                redoStrokes.length === 0 && styles.disabledBtn,
              ]}
              accessibilityLabel="Redo stroke"
            >
              <MaterialIcons name="redo" size={22} color={theme.textHeading} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDone}
              style={[styles.saveBtn, { backgroundColor: theme.accent }]}
              accessibilityLabel="Save drawing"
            >
              <MaterialIcons name="check" size={18} color={theme.onAccent} />
              <Text style={[styles.saveText, { color: theme.onAccent }]}>
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Drawing Canvas */}
        <View
          style={[
            styles.canvasWrap,
            { backgroundColor: canvasBg, borderColor: theme.border },
          ]}
          onLayout={handleLayout}
          {...panResponder.panHandlers}
        >
          <Svg style={StyleSheet.absoluteFill}>
            <CompletedStrokesLayer strokes={strokes} />
            {Platform.OS !== "web" ? (
              <Path
                ref={activePathRef}
                d=""
                stroke={isEraser ? canvasBg : penColor}
                strokeWidth={isEraser ? strokeWidth * 2.5 : strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              webActivePath && (
                <Path
                  d={webActivePath.d}
                  stroke={webActivePath.color}
                  strokeWidth={webActivePath.width}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )
            )}
          </Svg>

          {strokes.length === 0 && !isDrawing && (
            <View style={styles.hintOverlay} pointerEvents="none">
              <MaterialIcons
                name="draw"
                size={32}
                color={theme.textSecondary}
              />
              <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                Draw with your finger
              </Text>
            </View>
          )}
        </View>

        {/* Bottom Drawing Tools */}
        <View
          style={[
            styles.toolbar,
            {
              backgroundColor: theme.surfaceElevated,
              borderTopColor: theme.border,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          {/* Active Palette Swatches + Palette Picker Button */}
          <View style={styles.swatchRow}>
            {activePaletteColors.map((color, idx) => {
              const active = !isEraser && penColor === color;
              return (
                <TouchableOpacity
                  key={`${selectedPaletteId}-${idx}`}
                  onPress={() => {
                    setIsEraser(false);
                    setPenColor(color);
                  }}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: color,
                      borderColor: active ? theme.accent : theme.border,
                      borderWidth: active ? 2.5 : 1,
                    },
                  ]}
                  accessibilityLabel={`Pen color ${color}`}
                />
              );
            })}

            <TouchableOpacity
              onPress={() => {
                setHexInput(customColors[editingSlotIdx] ?? "#FF3B30");
                setPaletteModalVisible(true);
              }}
              style={[
                styles.palettePickerBtn,
                {
                  backgroundColor: theme.accentSoft,
                  borderColor: theme.accent,
                },
              ]}
              accessibilityLabel="Choose color palette"
            >
              <MaterialIcons name="palette" size={18} color={theme.accent} />
            </TouchableOpacity>
          </View>

          <View style={styles.toolRow}>
            <View style={styles.widthGroup}>
              {STROKE_WIDTHS.map((w) => {
                const active = !isEraser && strokeWidth === w.value;
                return (
                  <TouchableOpacity
                    key={w.label}
                    onPress={() => {
                      setIsEraser(false);
                      setStrokeWidth(w.value);
                    }}
                    style={[
                      styles.widthBtn,
                      {
                        backgroundColor: active
                          ? theme.accentSoft
                          : theme.surface,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: Math.max(6, w.value + 3),
                        height: Math.max(6, w.value + 3),
                        borderRadius: 10,
                        backgroundColor: active
                          ? theme.accent
                          : theme.textHeading,
                      }}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.actionGroup}>
              <TouchableOpacity
                onPress={() => setIsEraser((prev) => !prev)}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: isEraser ? theme.accent : theme.surface,
                    borderColor: isEraser ? theme.accent : theme.border,
                  },
                ]}
              >
                <MaterialIcons
                  name="auto-fix-normal"
                  size={17}
                  color={isEraser ? theme.onAccent : theme.textHeading}
                />
                <Text
                  style={[
                    styles.toolChipText,
                    { color: isEraser ? theme.onAccent : theme.textHeading },
                  ]}
                >
                  Eraser
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleClear}
                disabled={strokes.length === 0}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: theme.dangerSoft,
                    borderColor: "transparent",
                  },
                  strokes.length === 0 && styles.disabledBtn,
                ]}
              >
                <MaterialIcons
                  name="delete-outline"
                  size={17}
                  color={theme.danger}
                />
                <Text style={[styles.toolChipText, { color: theme.danger }]}>
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Drawing Color Palette Picker Modal */}
        <Modal
          visible={paletteModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setPaletteModalVisible(false)}
        >
          <Pressable
            style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
            onPress={() => setPaletteModalVisible(false)}
          >
            <Pressable
              style={[
                styles.paletteSheet,
                {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View
                style={[
                  styles.handle,
                  { backgroundColor: theme.textSecondary },
                ]}
              />
              <View style={styles.paletteSheetHeader}>
                <Text
                  style={[styles.paletteSheetTitle, { color: theme.textHeading }]}
                >
                  Sketch Color Palette
                </Text>
                <TouchableOpacity
                  onPress={() => setPaletteModalVisible(false)}
                  accessibilityLabel="Done palette"
                >
                  <Text
                    style={[styles.paletteDoneText, { color: theme.accent }]}
                  >
                    Done
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.paletteScrollContent}
              >
                {/* Preset Palettes */}
                <Text
                  style={[
                    styles.paletteSectionLabel,
                    { color: theme.textSecondary },
                  ]}
                >
                  PRESET PALETTES
                </Text>
                {PRESET_PALETTES.map((preset) => {
                  const active = selectedPaletteId === preset.id;
                  return (
                    <TouchableOpacity
                      key={preset.id}
                      onPress={() => handleSelectPalette(preset.id)}
                      style={[
                        styles.presetCard,
                        {
                          backgroundColor: active
                            ? theme.accentSoft
                            : theme.surface,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.presetTopRow}>
                        <Text
                          style={[
                            styles.presetName,
                            { color: theme.textHeading },
                          ]}
                        >
                          {preset.name}
                        </Text>
                        {active && (
                          <MaterialIcons
                            name="check-circle"
                            size={18}
                            color={theme.accent}
                          />
                        )}
                      </View>
                      <View style={styles.presetDots}>
                        {preset.colors.map((c, i) => (
                          <View
                            key={i}
                            style={[
                              styles.miniDot,
                              { backgroundColor: c, borderColor: theme.border },
                            ]}
                          />
                        ))}
                      </View>
                    </TouchableOpacity>
                  );
                })}

                {/* Custom Editable Palette */}
                <Text
                  style={[
                    styles.paletteSectionLabel,
                    { color: theme.textSecondary, marginTop: 8 },
                  ]}
                >
                  CUSTOM PALETTE (TAP A SLOT TO EDIT)
                </Text>
                <View
                  style={[
                    styles.customEditorBox,
                    {
                      backgroundColor: theme.surface,
                      borderColor:
                        selectedPaletteId === "custom"
                          ? theme.accent
                          : theme.border,
                    },
                  ]}
                >
                  <View style={styles.customSlotsRow}>
                    {customColors.map((col, idx) => {
                      const isEditing = editingSlotIdx === idx;
                      return (
                        <TouchableOpacity
                          key={idx}
                          onPress={() => {
                            setEditingSlotIdx(idx);
                            setHexInput(col);
                            handleSelectPalette("custom");
                          }}
                          style={[
                            styles.customSlotDot,
                            {
                              backgroundColor: col,
                              borderColor: isEditing
                                ? theme.accent
                                : theme.border,
                              borderWidth: isEditing ? 3 : 1,
                            },
                          ]}
                        />
                      );
                    })}
                  </View>

                  <View style={styles.pickerGrid}>
                    {PICKER_COLOR_GRID.map((c) => (
                      <TouchableOpacity
                        key={c}
                        onPress={() => handleSetCustomSlotColor(c)}
                        style={[
                          styles.gridSwatch,
                          {
                            backgroundColor: c,
                            borderColor:
                              customColors[editingSlotIdx] === c
                                ? theme.accent
                                : theme.border,
                          },
                        ]}
                      />
                    ))}
                  </View>

                  <View style={styles.hexRow}>
                    <View
                      style={[
                        styles.hexPreview,
                        {
                          backgroundColor: isHexValid
                            ? hexInput.startsWith("#")
                              ? hexInput
                              : `#${hexInput}`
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
                      value={hexInput}
                      onChangeText={setHexInput}
                      placeholder="#FF3B30"
                      placeholderTextColor={theme.textSecondary}
                      autoCapitalize="characters"
                      maxLength={7}
                    />
                    <TouchableOpacity
                      disabled={!isHexValid}
                      onPress={() => handleSetCustomSlotColor(hexInput)}
                      style={[
                        styles.hexApplyBtn,
                        { backgroundColor: theme.accent },
                        !isHexValid && styles.disabledBtn,
                      ]}
                    >
                      <Text
                        style={[styles.hexApplyText, { color: theme.onAccent }]}
                      >
                        Set
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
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
  title: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledBtn: {
    opacity: 0.35,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    marginLeft: 4,
  },
  saveText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 13,
  },
  canvasWrap: {
    flex: 1,
    margin: 12,
    borderRadius: Border.br_xs + 2,
    borderWidth: 1,
    overflow: "hidden",
  },
  hintOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    opacity: 0.45,
  },
  hintText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  },
  toolbar: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 12,
  },
  swatchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  swatch: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  palettePickerBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  toolRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  widthGroup: {
    flexDirection: "row",
    gap: 8,
  },
  widthBtn: {
    width: 38,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionGroup: {
    flexDirection: "row",
    gap: 8,
  },
  toolChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  toolChipText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  paletteSheet: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    maxHeight: "82%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    opacity: 0.4,
    marginBottom: 12,
  },
  paletteSheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  paletteSheetTitle: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
  },
  paletteDoneText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 15,
  },
  paletteScrollContent: {
    gap: 8,
    paddingBottom: 12,
  },
  paletteSectionLabel: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    letterSpacing: 0.9,
    marginBottom: 2,
  },
  presetCard: {
    borderRadius: Border.br_xs,
    borderWidth: 1,
    padding: 11,
    gap: 8,
  },
  presetTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  presetName: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 14,
  },
  presetDots: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  miniDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
  customEditorBox: {
    borderRadius: Border.br_xs,
    borderWidth: 1.5,
    padding: 12,
    gap: 12,
  },
  customSlotsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  customSlotDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  pickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gridSwatch: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1.5,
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
  },
  hexApplyBtn: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  hexApplyText: {
    fontFamily: FontFamily.screenHeader,
    fontSize: 13,
  },
});
