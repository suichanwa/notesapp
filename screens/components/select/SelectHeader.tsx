import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Color, Padding, FontFamily } from '../../styles/GlobalStyles';

interface SelectHeaderProps {
  onCancel: () => void;
  onSelectAll: () => void;
  selectedCount: number;
  totalCount: number;
}

const SelectHeader = ({ onCancel, onSelectAll, selectedCount, totalCount }: SelectHeaderProps) => {
  return (
    <View style={styles.header}>
      <View style={styles.navigationBar}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={onCancel}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        
        <Text style={styles.title}>Select Items</Text>
        
        <TouchableOpacity
          style={styles.headerButton}
          onPress={onSelectAll}
        >
          <Text style={styles.selectAllText}>
            {selectedCount === totalCount ? "Unselect All" : "Select All"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 104,
    backgroundColor: Color.orangeDarkBg,
    borderBottomWidth: 1,
    borderBottomColor: Color.colorDimgray,
  },
  navigationBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Padding.p_base,
    paddingTop: 56,
    height: 104,
  },
  headerButton: {
    minWidth: 80,
    paddingVertical: 8,
  },
  cancelText: {
    color: Color.orangeDarkAccent,
    fontSize: 17,
    fontFamily: "Inter-SemiBold",
    letterSpacing: -0.4,
    lineHeight: 22,
  },
  selectAllText: {
    color: Color.orangeDarkAccent,
    fontSize: 17,
    fontFamily: "Inter-SemiBold",
    textAlign: "right",
    letterSpacing: -0.4,
    lineHeight: 22,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: 17,
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: -0.4,
    lineHeight: 22,
  },
});

export default SelectHeader;