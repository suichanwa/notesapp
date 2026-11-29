import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import { Border, FontFamily, FontSize } from "../../styles/GlobalStyles";
import { useTheme } from "../../../util/ThemeContext";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface MonthYearSelectorProps {
  visible: boolean;
  currentMonth: Date;
  onSelect: (month: number, year: number) => void;
  onClose: () => void;
}

export const MonthYearSelector: React.FC<MonthYearSelectorProps> = ({
  visible,
  currentMonth,
  onSelect,
  onClose,
}) => {
  const { theme } = useTheme();
  const [selectedYear, setSelectedYear] = useState(currentMonth.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.getMonth());

  useEffect(() => {
    if (visible) {
      setSelectedYear(currentMonth.getFullYear());
      setSelectedMonth(currentMonth.getMonth());
    }
  }, [visible, currentMonth]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: theme.textHeading }]}>
            Jump to Month
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.yearRow}
          >
            {years.map((year) => {
              const active = year === selectedYear;
              return (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearChip,
                    {
                      backgroundColor: active ? theme.accent : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                  onPress={() => setSelectedYear(year)}
                >
                  <Text
                    style={[
                      styles.yearText,
                      { color: active ? theme.onAccent : theme.textHeading },
                    ]}
                  >
                    {year}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.monthGrid}>
            {MONTHS.map((label, idx) => {
              const active = idx === selectedMonth;
              return (
                <TouchableOpacity
                  key={label}
                  style={[
                    styles.monthChip,
                    {
                      backgroundColor: active
                        ? theme.accentSoft
                        : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                  onPress={() => {
                    setSelectedMonth(idx);
                    onSelect(idx, selectedYear);
                    onClose();
                  }}
                >
                  <Text
                    style={[
                      styles.monthText,
                      { color: active ? theme.accent : theme.textHeading },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  title: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size,
    marginBottom: 14,
    textAlign: "center",
  },
  yearRow: {
    gap: 8,
    paddingBottom: 14,
  },
  yearChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  yearText: {
    fontFamily: FontFamily.captions,
    fontSize: 13,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
  },
  monthChip: {
    width: "30.8%",
    paddingVertical: 11,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
    alignItems: "center",
  },
  monthText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
  },
});
