import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Color, FontFamily, FontSize } from '../../styles/GlobalStyles';

const MonthYearSelector = ({ selectedDate }) => (
  <View style={styles.calendarHeader}>
    <Text style={styles.monthYear}>
      {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  calendarHeader: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'flex-start',
  },
  monthYear: {
    color: Color.orangeDarkTextHeading,
    fontSize: 28,
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
});

export default MonthYearSelector;