import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import Editcontained from "../../assets/editcontained.svg";
import Colorswatch02 from "../../assets/color-swatch-02.svg";
import ViewList from "../../assets/view-list.svg";
import ViewGrid from "../../assets/view-grid.svg";
import Box from "../../assets/box.svg";
import Settings from "../../assets/settings.svg";
import Calendar from "../../assets/Calendar.svg";
import { Color, Padding } from "../styles/GlobalStyles";
import { useNavigation } from "@react-navigation/native";

interface MenuProps {
  menuVisible: boolean;
  toggleMenu: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
}

const Menu: React.FC<MenuProps> = ({
  menuVisible,
  toggleMenu,
  currentView,
  onViewChange,
}) => {
  const navigation = useNavigation();
  const [animation] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    if (menuVisible) {
      Animated.spring(animation, {
        toValue: 1,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(animation, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }).start();
    }
  }, [menuVisible, animation]);

  const scale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1],
  });

  const opacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const views = [
    { id: "grid", label: "Grid View", icon: ViewGrid },
    { id: "list", label: "List View", icon: ViewList },
  ];

  const renderViewSection = () => (
    <View style={styles.menuSection}>
      <Text style={styles.sectionHeader}>View</Text>
      {views.map((view) => (
        <TouchableOpacity
          key={view.id}
          style={[
            styles.row,
            styles.rowFlexBox,
            currentView === view.id && styles.selectedRow,
          ]}
          onPress={() => {
            onViewChange(view.id);
            toggleMenu();
          }}
        >
          <Text
            style={[
              styles.label,
              currentView === view.id && styles.selectedLabel,
            ]}
            numberOfLines={2}
          >
            {view.label}
          </Text>
          <view.icon
            width={24}
            height={24}
            style={currentView === view.id ? styles.selectedIcon : styles.icon}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  if (!menuVisible) return null;

  return (
    <Modal visible={true} transparent animationType="none">
      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.overlayTouchable} onPress={toggleMenu} />
        <Animated.View
          style={[
            styles.menuContent,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          {/* Edit button => navigates to SelectItems for editing/pinning */}
          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("SelectItems", { mode: "edit" });
              toggleMenu();
            }}
          >
            <Text style={styles.label}>Edit</Text>
            <Editcontained width={24} height={24} style={styles.icon} />
          </TouchableOpacity>

          {renderViewSection()}

          <TouchableOpacity style={[styles.row, styles.rowFlexBox]}>
            <Text style={styles.label}>Theme</Text>
            <Colorswatch02 width={24} height={24} style={styles.icon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("ArchiveScreen");
              toggleMenu();
            }}
          >
            <Text style={styles.label}>Archived</Text>
            <Box width={24} height={24} style={styles.icon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("CalendarScreen");
              toggleMenu();
            }}
          >
            <Text style={styles.label}>Calendar</Text>
            <Calendar width={24} height={24} style={styles.icon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowFlexBox]}
            onPress={() => {
              navigation.navigate("SettingsScreen");
              toggleMenu();
            }}
          >
            <Text style={styles.label}>Settings</Text>
            <Settings width={24} height={24} style={styles.icon} />
          </TouchableOpacity>
        </Animated.View>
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
  overlayTouchable: {
    flex: 1,
    width: "100%",
  },
  menuContent: {
    position: "absolute",
    top: 108,
    left: 16,
    width: 180,
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: 8,
    paddingVertical: Padding.p_base,
    borderWidth: 1,
    borderColor: Color.colorDarkgray,
  },
  menuSection: {
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: Color.colorDarkgray,
    marginVertical: Padding.p_base / 2,
  },
  sectionHeader: {
    fontFamily: "Inter-SemiBold",
    fontSize: 17,
    fontStyle: "normal",
    fontWeight: "600",
    lineHeight: 22,
    letterSpacing: -0.4,
    color: Color.orangeDarkTextSecondary,
    backgroundColor: Color.orangeDarkBg,
    paddingHorizontal: Padding.p_base,
    paddingVertical: 4,
  },
  rowFlexBox: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    paddingHorizontal: Padding.p_base,
  },
  row: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: Color.colorDarkgray,
    borderStyle: "solid",
    backgroundColor: Color.orangeDarkSystem,
  },
  label: {
    flex: 1,
    fontFamily: "Inter-SemiBold",
    fontSize: 17,
    fontStyle: "normal",
    fontWeight: "600",
    lineHeight: 22,
    letterSpacing: -0.4,
    color: Color.orangeDarkTextHeading,
  },
  icon: {
    color: Color.orangeDarkTextHeading,
  },
  selectedRow: {
    backgroundColor: Color.orangeDarkAccent,
  },
  selectedLabel: {
    color: Color.orangeDarkBg,
  },
  selectedIcon: {
    color: Color.orangeDarkBg,
  },
});

export default Menu;