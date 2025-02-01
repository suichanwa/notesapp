import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Pushpin from "../../assets/push-pin.svg";
import BookmarkOutline from "../../assets/bookmark.svg";
import BookmarkFilled from "../../assets/bookmarked.svg";
import ThreeDots from "../../assets/three-dots.svg";
import { Color, Padding, FontFamily, FontSize, Border } from "../styles/GlobalStyles";

const NoteCard = ({ note, isGridView, selectable, isSelected, onSelect, onUpdate }) => {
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

  return (
    <TouchableOpacity 
      onPress={() => selectable && onSelect && onSelect()}
      style={[
        styles.cardContainer,
        !isGridView && styles.listCard,
        isSelected && styles.selectedCard
      ]}
      activeOpacity={0.7}
    >
      {selectable && (
        <View style={styles.radioContainer}>
          <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
            {isSelected && <View style={styles.radioInner} />}
          </View>
        </View>
      )}

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.timeStamp}>
            {formatTime(note.createdAt)}
          </Text>
          <View style={styles.headerRight}>
            {note.isPinned && <Pushpin style={styles.pinIcon} width={16} height={16} />}
            <TouchableOpacity 
              style={styles.menuButton}
              onPress={() => console.log("Menu clicked")}
            >
              <ThreeDots width={20} height={20} style={styles.menuIcon} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {note.title || "Untitled"}
          </Text>
        </View>

        <Text style={styles.noteText} numberOfLines={2}>
          {note.content}
        </Text>

        <View style={styles.cardFooter}>
          <TouchableOpacity 
            style={styles.bookmarkButton}
            onPress={handleBookmark}
          >
            {isBookmarked ? (
              <BookmarkFilled width={20} height={20} color={Color.orangeDarkAccent} />
            ) : (
              <BookmarkOutline width={20} height={20} color={Color.orangeDarkTextSecondary} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Color.orangeDarkSurface,
    borderRadius: Border.br_3xs,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
    margin: 4,
    overflow: 'hidden',
  },
  listCard: {
    flexDirection: 'row',
    marginBottom: 8,
    marginHorizontal: 0,
  },
  cardContent: {
    padding: 12,
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeStamp: {
    color: Color.orangeDarkTextSecondary,
    fontSize: FontSize.body_size, // Increased from captions_size
    fontFamily: FontFamily.captions,
  },
  pinIcon: {
    opacity: 0.6,
    color: Color.orangeDarkTextSecondary,
    marginRight: 8,
  },
  menuIcon: {
    color: Color.orangeDarkTextSecondary,
  },
  menuButton: {
    padding: 4,
  },
  titleContainer: {
    marginBottom: 4,
  },
  title: {
    color: Color.orangeDarkTextHeading,
    fontSize: 18, // Increased from body_size
    fontFamily: FontFamily.screenHeader,
    fontWeight: '600',
  },
  noteText: {
    color: Color.orangeDarkTextSecondary,
    fontSize: 16, // Increased from body_size
    fontFamily: FontFamily.body,
    lineHeight: 22, // Increased from 20
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  bookmarkButton: {
    padding: 4,
  },
  selectedCard: {
    borderColor: Color.orangeDarkAccent,
    borderWidth: 2,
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
  }
});

export default NoteCard;