import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
} from "react-native";
import Editcontained from "../../assets/editcontained.svg";
import Colorswatch02 from "../../assets/color-swatch-02.svg";
import ViewList from "../../assets/view-list.svg";
import ViewGrid from "../../assets/view-grid.svg";
import Box from "../../assets/box.svg";
import Settings from "../../assets/settings.svg";
import Calendar from "../../assets/Calendar.svg";
import Chevronright from "../../assets/chevronright.svg";
import { Color, Padding, FontFamily, FontSize, Border, Gap } from "../styles/GlobalStyles";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../../util/ThemeContext";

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
  const { theme, toggleTheme } = useTheme();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [animation] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    const animate = (toValue: number) => {
      Animated.timing(animation, {
        toValue,
        duration: 200,
        useNativeDriver: true,
      }).start();
    };

    animate(menuVisible ? 1 : 0);
  }, [menuVisible, animation]);

  const menuScale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1],
  });

  const menuOpacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const subMenuTranslateX = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [180, 0],
  });

  const subMenuOpacity = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.5, 1],
  });

  const views = [
    { id: "grid", label: "Grid View", icon: ViewGrid },
    { id: "calendar", label: "Calendar", icon: Calendar, route: "CalendarScreen" },
    { id: "list", label: "List View", icon: ViewList },
  ];

  const handleViewPress = () => {
    setIsExpanded(!isExpanded);
  };

  const handleViewSelect = (view) => {
    if (view.route) {
      navigation.navigate(view.route);
      toggleMenu();
    } else {
      onViewChange(view.id);
      setIsExpanded(false);
      toggleMenu();
    }
  };

  const renderViewSection = () => {
    if (!isExpanded) return null;

    return (
      <Animated.View
        style={[
          styles.subMenuContent,
          {
            opacity: subMenuOpacity,
            transform: [{ translateX: subMenuTranslateX }],
          },
        ]}
      >
        {views.map((view) => (
          <TouchableOpacity
            key={view.id}
            style={[
              styles.row,
              styles.rowFlexBox,
              currentView === view.id && styles.selectedRow,
            ]}
            onPress={() => handleViewSelect(view)}
          >
            <Text
              style={[
                styles.subMenuLabel,
                currentView === view.id && styles.selectedLabel,
              ]}
              numberOfLines={2}
            >
              {view.label}
            </Text>
            <view.icon
              width={24}
              height={24}
              style={[
                styles.icon,
                currentView === view.id && styles.selectedIcon,
              ]}
            />
          </TouchableOpacity>
        ))}
      </Animated.View>
    );
  };

  return (
    <Modal visible={menuVisible} transparent animationType="none">
      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          onPress={() => {
            toggleMenu();
            setIsExpanded(false);
          }}
        />
        <Animated.View
          style={[
            styles.menuContent,
            {
              opacity: menuOpacity,
              transform: [{ scale: menuScale }],
            },
          ]}
        >
          <View style={styles.section}>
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

            <TouchableOpacity
              style={[styles.row, styles.rowFlexBox]}
              onPress={() => {
                toggleMenu();
              }}
            >
              <Text style={styles.label}>Theme</Text>
              <Colorswatch02 width={24} height={24} style={styles.icon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.row, styles.rowFlexBox, styles.viewRow]}
              onPress={handleViewPress}
            >
              <Text style={styles.label}>View</Text>
              <Chevronright width={24} height={24} style={styles.icon} />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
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
                navigation.navigate("SettingsScreen");
                toggleMenu();
              }}
            >
              <Text style={styles.label}>Settings</Text>
              <Settings width={24} height={24} style={styles.icon} />
            </TouchableOpacity>
          </View>
        </Animated.View>
        {renderViewSection()}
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
    flexDirection: "row",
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
    backgroundColor: Color.orangeDarkBg,
    borderRadius: Border.br_xs,
    borderWidth: 1,
    borderColor: Color.colorDarkgray,
    borderStyle: "solid",
    overflow: "hidden",
  },
  subMenuContent: {
    position: "absolute",
    top: 196,
    left: 196,
    width: 180,
    backgroundColor: Color.orangeDarkBg,
    borderRadius: Border.br_xs,
    borderWidth: 1,
    borderColor: Color.colorDarkgray,
    borderStyle: "solid",
    overflow: "hidden",
  },
  section: {
    paddingTop: Padding.p_5xs,
    borderBottomWidth: 0.5,
    borderBottomColor: Color.colorDarkgray,
  },
  row: {
    backgroundColor: Color.orangeDarkSystem,
    borderBottomWidth: 0.5,
    height: 44,
    paddingHorizontal: Padding.p_base,
    paddingVertical: 0,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    borderColor: Color.colorDarkgray,
    borderStyle: "solid",
  },
  label: {
    flex: 1,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.body,
    lineHeight: 22,
    letterSpacing: 0,
  },
  subMenuLabel: {
    flex: 1,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  icon: {
    marginLeft: Gap.gap_md,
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
  viewRow: {
    backgroundColor: Color.orangeDarkSystem,
  }
});

export default Menu;``