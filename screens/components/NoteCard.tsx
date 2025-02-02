import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Pushpin from "../../assets/push-pin.svg";
import BookmarkOutline from "../../assets/bookmark.svg";
import BookmarkFilled from "../../assets/bookmarked.svg";
import ThreeDots from "../../assets/three-dots.svg";
import { Color, Padding, FontFamily, FontSize, Border } from "../styles/GlobalStyles";

const NoteCard = ({ note, isGridView, selectable, isSelected, onSelect, onUpdate }) => {
  const navigation = useNavigation();
  const [isBookmarked, setIsBookmarked] = React.useState(note.isSaved);

  const handleBookmark = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      if (savedNotes) {
        const allNotes = JSON.parse(savedNotes);
        const updatedNotes = allNotes.map(n =>
          n.id === note.id ? { ...n, isSaved: !n.isSaved } : n
        );
        await AsyncStorage.setItem("notes", JSON.stringify(updatedNotes));
        setIsBookmarked(!isBookmarked);
        onUpdate && onUpdate(updatedNotes);
      }
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handlePress = () => {
    if (selectable && onSelect) {
      onSelect(note);
    } else {
      navigation.navigate("ViewNote", { note });
    }
  };

  return (
    <TouchableOpacity 
      onPress={handlePress}
      activeOpacity={0.8}
      style={[
        styles.cardContainer,
        isGridView ? styles.gridCard : styles.listCard,
        isSelected && styles.selectedCard
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.timeStamp}>
            {formatTime(note.createdAt)}
          </Text>
          <View style={styles.headerRight}>
            {note.isPinned && (
              <Pushpin width={16} height={16} style={styles.pinIcon} />
            )}
            <TouchableOpacity 
              style={styles.menuButton}
              onPress={() => console.log("Menu clicked")}
            >
              <ThreeDots width={20} height={20} style={styles.icon} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {note.title || "Untitled"}
          </Text>
        </View>

        <Text style={styles.content} numberOfLines={3}>
          {note.content}
        </Text>

        <View style={styles.cardFooter}>
          <TouchableOpacity 
            style={styles.bookmarkButton}
            onPress={handleBookmark}
          >
            {isBookmarked ? (
              <BookmarkFilled width={16} height={16} style={styles.icon} />
            ) : (
              <BookmarkOutline width={16} height={16} style={styles.icon} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {selectable && (
        <View style={styles.radioContainer}>
          <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
            {isSelected && <View style={styles.radioInner} />}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Color.orangeDarkSystem,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
    padding: 16,
    margin: 8,
  },
  gridCard: {
    flex: 1,
    marginHorizontal: 8,
    minHeight: 180,
  },
  listCard: {
    width: '100%',
    marginVertical: 8,
  },
  selectedCard: {
    borderColor: Color.orangeDarkAccent,
    borderWidth: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeStamp: {
    fontSize: FontSize.captions_size,
    color: Color.orangeDarkTextSecondary,
    fontFamily: FontFamily.captions,
  },
  titleContainer: {
    marginBottom: 8,
  },
  title: {
    fontSize: FontSize.header5_size,
    fontFamily: FontFamily.screenHeader,
    color: Color.orangeDarkTextHeading,
    fontWeight: '600',
  },
  content: {
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    color: Color.orangeDarkTextSecondary,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  bookmarkButton: {
    padding: 4,
  },
  icon: {
    color: Color.orangeDarkTextHeading,
  },
  pinIcon: {
    color: Color.orangeDarkTextHeading,
    marginRight: 8,
  },
  menuButton: {
    padding: 4,
  },
  radioContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Color.orangeDarkTextSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: Color.orangeDarkAccent,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Color.orangeDarkAccent,
  },
});

export default NoteCard;