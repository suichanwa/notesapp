import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
} from "react-native";
import { 
  MdEdit, 
  MdPalette, 
  MdViewList, 
  MdGridView, 
  MdArchive, 
  MdSettings, 
  MdCalendarMonth, 
  MdChevronRight 
} from "react-icons/md";
import { Color, Padding, FontFamily, FontSize, Border, Gap } from "../styles/GlobalStyles";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "../../util/ThemeContext";
import { RootStackParamList } from "../../types/app";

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
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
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

  type ViewOption = {
    id: string;
    label: string;
    icon: React.ComponentType<{ size?: number; style?: { color?: string } }>;
    route?: keyof RootStackParamList;
  };

  const views: ViewOption[] = [
    { id: "grid", label: "Grid View", icon: MdGridView },
    { id: "calendar", label: "Calendar", icon: MdCalendarMonth, route: "CalendarScreen" },
    { id: "list", label: "List View", icon: MdViewList },
  ];

  const handleViewPress = () => {
    setIsExpanded(!isExpanded);
  };

  const handleViewSelect = (view: ViewOption) => {
    if (view.route) {
      navigation.navigate(view.route);
      toggleMenu();
    } else {
      onViewChange(view.id);
      setIsExpanded(false);
      toggleMenu();
    }
  };

  const closeMenu = () => {
    toggleMenu();
    setIsExpanded(false);
  };

  return (
    <Modal 
      visible={menuVisible} 
      transparent 
      animationType="fade"
      onRequestClose={closeMenu}
    >
      <TouchableWithoutFeedback onPress={closeMenu}>
        <View style={styles.menuContainer}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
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
                  <MdEdit size={24} style={styles.icon} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.row, styles.rowFlexBox]}
                  onPress={() => {
                    toggleTheme();
                    toggleMenu();
                  }}
                >
                  <Text style={styles.label}>Theme</Text>
                  <MdPalette size={24} style={styles.icon} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.row, styles.rowFlexBox, styles.viewRow]}
                  onPress={handleViewPress}
                >
                  <Text style={styles.label}>View</Text>
                  <MdChevronRight size={24} style={styles.icon} />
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
                  <MdArchive size={24} style={styles.icon} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.row, styles.rowFlexBox]}
                  onPress={() => {
                    navigation.navigate("SettingsScreen");
                    toggleMenu();
                  }}
                >
                  <Text style={styles.label}>Settings</Text>
                  <MdSettings size={24} style={styles.icon} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>

          {isExpanded && (
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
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
                      size={24}
                      style={{
                        color:
                          currentView === view.id
                            ? Color.orangeDarkBg
                            : Color.orangeDarkTextHeading,
                      }}
                    />
                  </TouchableOpacity>
                ))}
              </Animated.View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  menuContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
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
    zIndex: 10,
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
    zIndex: 11,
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
  rowFlexBox: {
    alignItems: "center",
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
  viewRow: {
    backgroundColor: Color.orangeDarkSystem,
  }
});

export default Menu;
