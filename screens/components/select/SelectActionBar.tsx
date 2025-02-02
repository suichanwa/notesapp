import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Color, Padding } from '../../styles/GlobalStyles';
import Pushpin from "../../../assets/push-pin.svg";
import Lock01 from "../../../assets/Lock.svg";
import Trailingicon2 from "../../../assets/trailingIcon2.svg";
import Box from "../../../assets/box.svg";
import Trash02 from "../../../assets/trash-02.svg";

interface SelectActionBarProps {
  onAction: (action: string) => void;
}

const SelectActionBar = ({ onAction }: SelectActionBarProps) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDeletePress = () => {
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handleConfirmDelete = () => {
    setShowDeleteModal(false);
    onAction('delete');
  };

  return (
    <View style={styles.bottomBar}>
      {/* Custom Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelDelete}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Notes</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete the selected notes?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.button, styles.cancelBtn]} onPress={handleCancelDelete}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.deleteBtn]} onPress={handleConfirmDelete}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onAction('pin')}
        >
          <Pushpin width={24} height={24} style={styles.actionIcon} />
          <Text style={styles.actionText}>Pin</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onAction('lock')}
        >
          <Lock01 width={24} height={24} style={styles.actionIcon} />
          <Text style={styles.actionText}>Lock</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onAction('save')}
        >
          <Trailingicon2 width={24} height={24} style={styles.actionIcon} />
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onAction('archive')}
        >
          <Box width={24} height={24} style={styles.actionIcon} />
          <Text style={styles.actionText}>Archive</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDeletePress}
        >
          <Trash02 width={24} height={24} style={styles.deleteIcon} />
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
    paddingVertical: 16,
    paddingHorizontal: Padding.p_base,
    zIndex: 999,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    minWidth: 56,
  },
  actionIcon: {
    color: Color.orangeDarkTextHeading,
    marginBottom: 4,
  },
  actionText: {
    color: Color.orangeDarkTextHeading,
    fontSize: 11,
    fontFamily: "Inter-SemiBold",
    letterSpacing: -0.4,
    lineHeight: 22,
  },
  deleteButton: {
    opacity: 0.8,
  },
  deleteIcon: {
    color: Color.orangeDarkTextHeading,
    marginBottom: 4,
  },
  deleteText: {
    color: "#FF453A",
    fontSize: 11,
    fontFamily: "Inter-SemiBold",
    letterSpacing: -0.4,
    lineHeight: 22,
  },
  /* Modal Styles */
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: Color.orangeDarkBg,
    width: '80%',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
  },
  modalTitle: {
    color: Color.orangeDarkTextHeading,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  modalMessage: {
    color: Color.orangeDarkTextHeading,
    fontSize: 14,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginLeft: 10,
    borderRadius: 4,
  },
  cancelBtn: {
    backgroundColor: Color.orangeDarkSurface,
  },
  deleteBtn: {
    backgroundColor: '#FF453A',
  },
  cancelText: {
    color: Color.orangeDarkTextHeading,
  },
});

export default SelectActionBar;