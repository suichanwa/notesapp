import React from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { NoteTableData } from "../../types/app";
import { Border, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useTheme } from "../../util/ThemeContext";

interface TableBlockViewProps {
  table: NoteTableData;
  onChange: (next: NoteTableData) => void;
  onRemove: () => void;
}

export const TableBlockView: React.FC<TableBlockViewProps> = ({
  table,
  onChange,
  onRemove,
}) => {
  const { theme } = useTheme();

  const colCount = Math.max(1, table.headers.length);
  const colWidth = colCount <= 2 ? 150 : colCount === 3 ? 116 : 104;

  const updateHeader = (colIdx: number, val: string) => {
    const nextHeaders = table.headers.map((h, i) => (i === colIdx ? val : h));
    onChange({ ...table, headers: nextHeaders });
  };

  const updateCell = (rowIdx: number, colIdx: number, val: string) => {
    const nextRows = table.rows.map((row, r) =>
      r === rowIdx ? row.map((cell, c) => (c === colIdx ? val : cell)) : row
    );
    onChange({ ...table, rows: nextRows });
  };

  const addRow = () => {
    const emptyRow = Array.from({ length: colCount }, () => "");
    onChange({ ...table, rows: [...table.rows, emptyRow] });
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
      >
        <View>
          {/* Header Row */}
          <View
            style={[
              styles.row,
              styles.headerRow,
              {
                borderBottomColor: theme.border,
                backgroundColor: theme.surfaceElevated,
              },
            ]}
          >
            {table.headers.map((header, cIdx) => (
              <View key={cIdx} style={[styles.cell, { width: colWidth }]}>
                <TextInput
                  style={[styles.headerInput, { color: theme.textHeading }]}
                  value={header}
                  onChangeText={(val) => updateHeader(cIdx, val)}
                  placeholder={`Col ${cIdx + 1}`}
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            ))}
          </View>

          {/* Body Rows */}
          {table.rows.map((row, rIdx) => (
            <View
              key={rIdx}
              style={[
                styles.row,
                rIdx < table.rows.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.divider,
                },
              ]}
            >
              {row.map((cell, cIdx) => (
                <View key={cIdx} style={[styles.cell, { width: colWidth }]}>
                  <TextInput
                    style={[styles.cellInput, { color: theme.textHeading }]}
                    value={cell}
                    onChangeText={(val) => updateCell(rIdx, cIdx, val)}
                    placeholder="—"
                    placeholderTextColor={theme.textSecondary}
                    multiline
                  />
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View
        style={[
          styles.footer,
          { borderTopColor: theme.divider },
        ]}
      >
        <TouchableOpacity onPress={addRow} style={styles.footerBtn}>
          <MaterialIcons name="add" size={15} color={theme.accent} />
          <Text style={[styles.footerText, { color: theme.accent }]}>
            Add row
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onRemove} style={styles.footerBtn}>
          <MaterialIcons
            name="delete-outline"
            size={15}
            color={theme.textSecondary}
          />
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Remove table
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Border.br_xs,
    borderWidth: 1,
    overflow: "hidden",
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  headerRow: {
    borderBottomWidth: 1,
  },
  cell: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    justifyContent: "center",
  },
  headerInput: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.size_smi + 0.5,
    paddingVertical: 0,
  },
  cellInput: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.size_smi + 0.5,
    lineHeight: 19,
    paddingVertical: 0,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderTopWidth: 1,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  footerText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
});
