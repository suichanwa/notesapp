import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Color, Padding, FontFamily, FontSize, Border } from '../../styles/GlobalStyles';

const CalendarGrid = ({ selectedDate, notes, onSelectDate }) => {
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const getPreviousMonthDays = (year, month) => {
    const firstDay = getFirstDayOfMonth(year, month);
    const daysInPreviousMonth = getDaysInMonth(year, month - 1);
    const days = [];
    
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: daysInPreviousMonth - i,
        month: 'prev'
      });
    }
    return days;
  };

  const getCurrentMonthDays = (year, month) => {
    const daysInMonth = getDaysInMonth(year, month);
    return Array.from({ length: daysInMonth }, (_, i) => ({
      date: i + 1,
      month: 'current'
    }));
  };

  const getNextMonthDays = (year, month, currentDays) => {
    const totalCurrentDays = currentDays.length;
    const daysNeeded = 42 - totalCurrentDays; // 6 rows * 7 days
    return Array.from({ length: daysNeeded }, (_, i) => ({
      date: i + 1,
      month: 'next'
    }));
  };

  const hasNoteOnDay = (date) => {
    return notes.some(note => {
      const noteDate = new Date(note.createdAt);
      return noteDate.getDate() === date &&
             noteDate.getMonth() === selectedDate.getMonth() &&
             noteDate.getFullYear() === selectedDate.getFullYear();
    });
  };

  const allDays = [
    ...getPreviousMonthDays(selectedDate.getFullYear(), selectedDate.getMonth()),
    ...getCurrentMonthDays(selectedDate.getFullYear(), selectedDate.getMonth())
  ];
  
  const daysWithNext = [
    ...allDays,
    ...getNextMonthDays(selectedDate.getFullYear(), selectedDate.getMonth(), allDays)
  ];

  return (
    <View style={styles.calendarGrid}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
        <Text key={day} style={styles.dayHeader}>{day}</Text>
      ))}
      {daysWithNext.map((day, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.dayCell,
            day.month !== 'current' && styles.inactiveDayCell,
            day.month === 'current' && day.date === selectedDate.getDate() && styles.selectedDay,
            day.month === 'current' && hasNoteOnDay(day.date) && styles.dayWithNote
          ]}
          onPress={() => {
            if (day.month === 'current') {
              onSelectDate(new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                day.date
              ));
            }
          }}
        >
          <Text style={[
            styles.dayText,
            day.month !== 'current' && styles.inactiveDayText,
            day.month === 'current' && day.date === selectedDate.getDate() && styles.selectedDayText
          ]}>
            {day.date}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dayHeader: {
    width: '14.28%',
    textAlign: 'center',
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    marginBottom: 8,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 1,
    borderRadius: Border.br_3xs,
  },
  selectedDay: {
    backgroundColor: Color.orangeDarkAccent,
  },
  dayWithNote: {
    borderWidth: 1,
    borderColor: Color.orangeDarkAccent,
  },
  dayText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  selectedDayText: {
    color: Color.orangeDarkBg,
  },
  inactiveDayCell: {
    opacity: 0.3,
  },
  inactiveDayText: {
    color: Color.orangeDarkTextSecondary,
  }
});

export default CalendarGrid;