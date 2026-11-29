import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  PanResponder,
  LayoutChangeEvent,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DrawingStroke } from "../../types/app";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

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

const PEN_COLORS = [
  "#FFFFFF",
  "#141414",
  "#E2340D",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#1D9BF0",
  "#A855F7",
];

const STROKE_WIDTHS = [
  { label: "Thin", value: 2.5 },
  { label: "Medium", value: 5 },
  { label: "Thick", value: 10 },
];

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

  const [strokes, setStrokes] = useState<DrawingStroke[]>(initialStrokes);
  const [redoStrokes, setRedoStrokes] = useState<DrawingStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawingStroke | null>(null);
  const [penColor, setPenColor] = useState<string>(defaultInk);
  const [strokeWidth, setStrokeWidth] = useState<number>(5);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  const canvasSizeRef = useRef({ width: 360, height: 480 });
  const activeStrokeRef = useRef<DrawingStroke | null>(null);
  const penColorRef = useRef(penColor);
  const strokeWidthRef = useRef(strokeWidth);
  const isEraserRef = useRef(isEraser);
  const canvasBgRef = useRef(canvasBg);

  penColorRef.current = penColor;
  strokeWidthRef.current = strokeWidth;
  isEraserRef.current = isEraser;
  canvasBgRef.current = canvasBg;

  React.useEffect(() => {
    if (visible) {
      setStrokes(initialStrokes);
      setRedoStrokes([]);
      setActiveStroke(null);
      setPenColor(isDark ? "#FFFFFF" : "#141414");
      setIsEraser(false);
    }
  }, [visible, initialStrokes, isDark]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const next: DrawingStroke = {
            points: [{ x: locationX, y: locationY }],
            color: isEraserRef.current
              ? canvasBgRef.current
              : penColorRef.current,
            width: isEraserRef.current
              ? strokeWidthRef.current * 2.5
              : strokeWidthRef.current,
          };
          activeStrokeRef.current = next;
          setActiveStroke(next);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const cur = activeStrokeRef.current;
          if (!cur) return;
          const updated: DrawingStroke = {
            ...cur,
            points: [...cur.points, { x: locationX, y: locationY }],
          };
          activeStrokeRef.current = updated;
          setActiveStroke(updated);
        },
        onPanResponderRelease: () => {
          const finished = activeStrokeRef.current;
          activeStrokeRef.current = null;
          setActiveStroke(null);
          if (finished && finished.points.length > 0) {
            setStrokes((prev) => [...prev, finished]);
            setRedoStrokes([]);
          }
        },
        onPanResponderTerminate: () => {
          const finished = activeStrokeRef.current;
          activeStrokeRef.current = null;
          setActiveStroke(null);
          if (finished && finished.points.length > 0) {
            setStrokes((prev) => [...prev, finished]);
            setRedoStrokes([]);
          }
        },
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
      strokes,
      canvasWidth: canvasSizeRef.current.width,
      canvasHeight: canvasSizeRef.current.height,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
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
            {strokes.map((st, idx) => (
              <Path
                key={idx}
                d={pointsToSvgPath(st.points)}
                stroke={st.color}
                strokeWidth={st.width}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {activeStroke && (
              <Path
                d={pointsToSvgPath(activeStroke.points)}
                stroke={activeStroke.color}
                strokeWidth={activeStroke.width}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </Svg>

          {strokes.length === 0 && !activeStroke && (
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
          {/* Color Swatches */}
          <View style={styles.swatchRow}>
            {PEN_COLORS.map((color) => {
              const active = !isEraser && penColor === color;
              return (
                <TouchableOpacity
                  key={color}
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
          </View>

          {/* Widths + Eraser + Clear */}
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
                    backgroundColor: isEraser
                      ? theme.accent
                      : theme.surface,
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
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  swatchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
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
});
