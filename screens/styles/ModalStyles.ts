import { StyleSheet, Dimensions } from 'react-native';
import { Color, FontFamily, FontSize, Padding } from './GlobalStyles';

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Darker overlay
  },
  modalView: {
    width: Dimensions.get('window').width - 40,
    backgroundColor: Color.orangeDarkBg, // Match app background
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  modalText: {
    marginBottom: 16,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    color: Color.orangeDarkTextHeading,
  },
  titleInput: {
    width: '100%',
    height: 48,
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: 8,
    padding: 12,
    color: Color.orangeDarkTextHeading,
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  contentInput: {
    width: '100%',
    minHeight: 120,
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: 8,
    padding: 12,
    color: Color.orangeDarkTextHeading,
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    marginBottom: 16,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Color.orangeDarkSystem,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  saveButton: {
    backgroundColor: Color.orangeDarkAccent,
  },
  buttonText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
    color: Color.orangeDarkTextHeading,
  },
  saveButtonText: {
    color: '#FFFFFF',
  },
});

export default modalStyles;