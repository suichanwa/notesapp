// screens/components/TabBar.tsx
import * as React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Color, FontFamily, FontSize } from '../styles/GlobalStyles';
import Lock01 from "../../assets/Lock.svg";
import Checkcontained from "../../assets/check-contained.svg";
import Trailingicon2 from "../../assets/trailingIcon2.svg";
import Trailingicon21 from "../../assets/trailingIcon2_.svg";

const TabBar = ({ activeTab = 'notes' }) => {
  const navigation = useNavigation();

  return (
    <View style={styles.bottomTabBarWithLabels}>
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => navigation.navigate("HomeScreen")}
        >
          <Trailingicon21 
            width={24} 
            height={24} 
            style={activeTab === 'notes' ? styles.iconActive : styles.icon} 
          />
          <Text style={[
            styles.tabText, 
            activeTab === 'notes' ? styles.tabTextActive : styles.tabTextNormal
          ]}>
            Notes
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => navigation.navigate("TodosScreen")}
        >
          <Checkcontained 
            width={24} 
            height={24} 
            style={activeTab === 'todos' ? styles.iconActive : styles.icon} 
          />
          <Text style={[
            styles.tabText, 
            activeTab === 'todos' ? styles.tabTextActive : styles.tabTextNormal
          ]}>
            To-Dos
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => navigation.navigate("LockedScreen")}
        >
          <Lock01 
            width={24} 
            height={24} 
            style={activeTab === 'locked' ? styles.iconActive : styles.icon} 
          />
          <Text style={[
            styles.tabText, 
            activeTab === 'locked' ? styles.tabTextActive : styles.tabTextNormal
          ]}>
            Locked
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => navigation.navigate("SavedScreen")}
        >
          <Trailingicon2 
            width={24} 
            height={24} 
            style={activeTab === 'saved' ? styles.iconActive : styles.icon} 
          />
          <Text style={[
            styles.tabText, 
            activeTab === 'saved' ? styles.tabTextActive : styles.tabTextNormal
          ]}>
            Saved
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomTabBarWithLabels: {
    backgroundColor: Color.orangeDarkBg,
    borderTopWidth: 1,
    borderTopColor: Color.colorDimgray,
    paddingBottom: 10,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    zIndex: 998,
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tab: {
    height: 60,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabTextNormal: {
    color: Color.orangeDarkTextSecondary,
  },
  tabTextActive: {
    color: Color.orangeDarkAccent,
  },
  icon: {
    color: Color.orangeDarkTextSecondary,
  },
  iconActive: {
    color: Color.orangeDarkAccent,
  }
});

export default TabBar;