import * as React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Modal, 
  StyleSheet,
  ScrollView
} from 'react-native';
import { Color, Padding, FontFamily, FontSize, Border } from '../styles/GlobalStyles';

interface DatePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (date: Date) => void;
  selectedDate: Date;
}

const DatePicker = ({ visible, onClose, onSelect, selectedDate }: DatePickerProps) => {
  const [tempDate, setTempDate] = React.useState(selectedDate);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const years = Array.from(
    { length: 10 }, 
    (_, i) => new Date().getFullYear() - 5 + i
  );

  const handleSelect = () => {
    onSelect(tempDate);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Select Date</Text>
          
          <View style={styles.pickerContainer}>
            <View style={styles.column}>
              <Text style={styles.label}>Month</Text>
              <ScrollView style={styles.scrollView}>
                {months.map((month, index) => (
                  <TouchableOpacity
                    key={month}
                    style={[
                      styles.option,
                      tempDate.getMonth() === index && styles.selectedOption
                    ]}
                    onPress={() => {
                      const newDate = new Date(tempDate);
                      newDate.setMonth(index);
                      setTempDate(newDate);
                    }}
                  >
                    <Text style={[
                      styles.optionText,
                      tempDate.getMonth() === index && styles.selectedText
                    ]}>
                      {month}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.column}>
              <Text style={styles.label}>Year</Text>
              <ScrollView style={styles.scrollView}>
                {years.map(year => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.option,
                      tempDate.getFullYear() === year && styles.selectedOption
                    ]}
                    onPress={() => {
                      const newDate = new Date(tempDate);
                      newDate.setFullYear(year);
                      setTempDate(newDate);
                    }}
                  >
                    <Text style={[
                      styles.optionText,
                      tempDate.getFullYear() === year && styles.selectedText
                    ]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]} 
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.selectButton]}
              onPress={handleSelect}
            >
              <Text style={[styles.buttonText, styles.selectButtonText]}>
                Select
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    backgroundColor: Color.orangeDarkBg,
    borderRadius: Border.br_base,
    padding: Padding.p_base,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    textAlign: 'center',
    marginBottom: 16,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  column: {
    flex: 1,
    marginHorizontal: 8,
  },
  label: {
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    marginBottom: 8,
  },
  scrollView: {
    height: 200,
  },
  option: {
    padding: 12,
    borderRadius: Border.br_3xs,
  },
  selectedOption: {
    backgroundColor: Color.orangeDarkAccent,
  },
  optionText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    textAlign: 'center',
  },
  selectedText: {
    color: Color.orangeDarkBg,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Border.br_3xs,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Color.orangeDarkSystem,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  selectButton: {
    backgroundColor: Color.orangeDarkAccent,
  },
  buttonText: {
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
  },
  selectButtonText: {
    color: '#FFFFFF',
  },
});

export default DatePicker;