import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { DrawingStroke } from "../../types/app";
import { pointsToSvgPath } from "./DrawingModal";
import { useTheme } from "../../util/ThemeContext";

interface DrawingPreviewProps {
  strokes: DrawingStroke[];
  canvasWidth?: number;
  canvasHeight?: number;
  height?: number;
}

export const DrawingPreview: React.FC<DrawingPreviewProps> = ({
  strokes,
  canvasWidth = 360,
  canvasHeight = 480,
  height = 170,
}) => {
  const { isDark, theme } = useTheme();
  const bg = isDark ? "#121010" : "#FFFFFF";

  return (
    <View
      style={[
        styles.box,
        {
          height,
          backgroundColor: bg,
          borderColor: theme.border,
        },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
        preserveAspectRatio="xMidYMid meet"
      >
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
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    width: "100%",
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
});
