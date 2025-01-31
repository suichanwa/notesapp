import * as React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import Editcontained from "../../assets/editcontained.svg";
import Colorswatch02 from "../../assets/color-swatch-02.svg";
import ViewList from "../../assets/view-list.svg";
import ViewGrid from "../../assets/view-grid.svg";
import Box from "../../assets/box.svg";
import Settings from "../../assets/settings.svg";
import Calendar from "../../assets/Calendar.svg";
import { Color, Padding, FontFamily, FontSize } from "../styles/GlobalStyles";
import { useNavigation } from "@react-navigation/native";

const Menu = ({ menuVisible, toggleMenu, currentView, onViewChange }) => {
  const navigation = useNavigation();

  const views = [
    { id: 'grid', label: 'Grid View', icon: ViewGrid },
    { id: 'list', label: 'List View', icon: ViewList }
  ];

  const handleViewChange = (viewId) => {
    onViewChange(viewId);
    toggleMenu();
  };

  return (
    <Modal visible={menuVisible} animationType="slide" transparent={true}>
      <View style={styles.menuContainer}>
        <View style={[styles.menuContent, styles.menuBorder]}>
          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => console.log("Edit")}
          >
            <Text style={styles.label} numberOfLines={2}>
              Edit
            </Text>
            <Editcontained width={24} height={24} />
          </TouchableOpacity>

          <View style={styles.menuSection}>
            <Text style={styles.sectionHeader}>View</Text>
            {views.map((view) => (
              <TouchableOpacity
                key={view.id}
                style={[
                  styles.row,
                  styles.rowFlexBox,
                  currentView === view.id && styles.selectedRow
                ]}
                onPress={() => handleViewChange(view.id)}
              >
                <Text style={[
                  styles.label,
                  currentView === view.id && styles.selectedLabel
                ]}>
                  {view.label}
                </Text>
                <view.icon 
                  width={24} 
                  height={24} 
                  style={currentView === view.id ? { color: Color.orangeDarkBg } : undefined}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => console.log("Theme")}
          >
            <Text style={styles.label} numberOfLines={2}>
              Theme
            </Text>
            <Colorswatch02 width={24} height={24} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("ArchiveScreen");
              toggleMenu();
            }}
          >
            <Text style={styles.label} numberOfLines={2}>
              Archived
            </Text>
            <Box width={24} height={24} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("CalendarScreen");
              toggleMenu();
            }}
          >
            <Text style={styles.label} numberOfLines={2}>
              Calendar
            </Text>
            <Calendar width={24} height={24} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => console.log("Settings")}
          >
            <Text style={styles.label} numberOfLines={2}>
              Settings
            </Text>
            <Settings width={24} height={24} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.closeButton} 
          onPress={toggleMenu}
        >
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  menuContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  menuContent: {
    top: 108,
    left: 16,
    width: 180,
    zIndex: 3,
    borderColor: Color.colorDarkgray,
    borderRadius: 8,
    borderWidth: 1,
    position: "absolute",
    backgroundColor: Color.orangeDarkBg,
  },
  menuBorder: {
    borderWidth: 1,
    borderStyle: "solid",
    overflow: "hidden",
  },
  rowFlexBox: {
    paddingHorizontal: Padding.p_base,
    alignItems: "center",
    flexDirection: "row",
    alignSelf: "stretch",
  },
  label: {
    letterSpacing: 0,
    lineHeight: 22,
    display: "flex",
    textAlign: "left",
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.body,
    alignItems: "center",
    alignSelf: "stretch",
    overflow: "hidden",
    flex: 1,
  },
  row: {
    backgroundColor: Color.orangeDarkSystem,
    borderBottomWidth: 0.5,
    height: 44,
    paddingVertical: 0,
    borderColor: Color.colorDarkgray,
    borderStyle: "solid",
    paddingHorizontal: Padding.p_base,
  },
  menuSection: {
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: Color.colorDarkgray,
  },
  sectionHeader: {
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    paddingHorizontal: Padding.p_base,
    paddingVertical: 4,
    backgroundColor: Color.orangeDarkBg,
  },
  selectedRow: {
    backgroundColor: Color.orangeDarkAccent,
  },
  selectedLabel: {
    color: Color.orangeDarkBg,
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    left: 16,
    backgroundColor: Color.orangeDarkAccent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  closeButtonText: {
    color: Color.orangeDarkTextHeading,
    fontFamily: FontFamily.body,
    fontSize: FontSize.body_size,
  }
});

export default Menu;