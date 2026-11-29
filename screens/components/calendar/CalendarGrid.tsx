import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { FontFamily, FontSize } from "../../styles/GlobalStyles";
import { useTheme } from "../../../util/ThemeContext";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarGridProps {
  selectedDate: Date;
  currentMonth: Date;
  noteDateKeys: Set<string>;
  onSelectDate: (date: Date) => void;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  selectedDate,
  currentMonth,
  noteDateKeys,
  onSelectDate,
}) => {
  const { theme } = useTheme();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Monday first

  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selectedDate);

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.weekRow}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekCell}>
            <Text style={[styles.weekText, { color: theme.textSecondary }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cellDate, idx) => {
          if (!cellDate) {
            return <View key={`empty-${idx}`} style={styles.dayCell} />;
          }
          const key = toDateKey(cellDate);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const hasNotes = noteDateKeys.has(key);

          return (
            <TouchableOpacity
              key={key}
              style={styles.dayCell}
              onPress={() => onSelectDate(cellDate)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.dayPill,
                  isToday &&
                    !isSelected && {
                      borderWidth: 1,
                      borderColor: theme.accent,
                    },
                  isSelected && { backgroundColor: theme.accent },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: isSelected
                        ? theme.onAccent
                        : isToday
                        ? theme.accent
                        : theme.textHeading,
                      fontFamily:
                        isSelected || isToday
                          ? FontFamily.screenHeader
                          : FontFamily.body,
                    },
                  ]}
                >
                  {cellDate.getDate()}
                </Text>
              </View>
              <View
                style={[
                  styles.noteDot,
                  {
                    backgroundColor: hasNotes
                      ? isSelected
                        ? theme.accent
                        : theme.accent
                      : "transparent",
                  },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

interface MonthNavProps {
  currentMonth: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPressLabel: () => void;
  onPressToday: () => void;
}

export const CalendarMonthBar: React.FC<MonthNavProps> = ({
  currentMonth,
  onPrevMonth,
  onNextMonth,
  onPressLabel,
  onPressToday,
}) => {
  const { theme } = useTheme();
  const label = currentMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <View style={styles.monthBar}>
      <TouchableOpacity
        onPress={onPressLabel}
        style={styles.monthLabelBtn}
        activeOpacity={0.75}
      >
        <Text style={[styles.monthLabel, { color: theme.textHeading }]}>
          {label}
        </Text>
        <MaterialIcons
          name="keyboard-arrow-down"
          size={22}
          color={theme.textSecondary}
        />
      </TouchableOpacity>

      <View style={styles.monthControls}>
        <TouchableOpacity
          style={[styles.todayChip, { backgroundColor: theme.accentSoft }]}
          onPress={onPressToday}
        >
          <Text style={[styles.todayText, { color: theme.accent }]}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.arrowBtn, { backgroundColor: theme.surface }]}
          onPress={onPrevMonth}
          accessibilityLabel="Previous month"
        >
          <MaterialIcons
            name="chevron-left"
            size={22}
            color={theme.textHeading}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.arrowBtn, { backgroundColor: theme.surface }]}
          onPress={onNextMonth}
          accessibilityLabel="Next month"
        >
          <MaterialIcons
            name="chevron-right"
            size={22}
            color={theme.textHeading}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  monthBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  monthLabelBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  monthLabel: {
    fontFamily: FontFamily.screenHeader,
    fontSize: FontSize.header5_size + 1,
  },
  monthControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  todayChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  todayText: {
    fontFamily: FontFamily.captions,
    fontSize: 12,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  wrapper: {
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  weekCell: {
    flex: 1,
    alignItems: "center",
  },
  weekText: {
    fontFamily: FontFamily.captions,
    fontSize: 11,
    textTransform: "uppercase",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
    alignItems: "center",
    paddingVertical: 3,
  },
  dayPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 14,
  },
  noteDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
  },
});
