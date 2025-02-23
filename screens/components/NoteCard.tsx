import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Pushpin from "../../assets/push-pin.svg";
import BookmarkOutline from "../../assets/bookmark.svg";
import BookmarkFilled from "../../assets/bookmarked.svg";
import ThreeDots from "../../assets/three-dots.svg";
import { Color, Padding, FontFamily, FontSize, Gap } from "../styles/GlobalStyles";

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
    const noteDate = new Date(date);
    const now = new Date();
    
    const diffMinutes = Math.floor((now - noteDate) / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 60) {
      return `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`;
    }
    
    if (diffHours < 24) {
      return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    }

    if (diffDays < 7) {
      return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    }

    return noteDate.toLocaleDateString();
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
        styles.note,
        isGridView ? styles.gridCard : styles.listCard,
        isSelected && styles.selectedCard
      ]}
    >
      <View style={styles.cardMetadata}>
        <View style={styles.frameFlexBox}>
          <Text style={[styles.hoursAgo, styles.hoursAgoTypo]}>
            {formatTime(note.createdAt)}
          </Text>
          {note.isPinned && (
            <Pushpin width={16} height={16} style={styles.pinIcon} />
          )}
        </View>

        <View style={styles.cardTitle}>
          <Text style={styles.groceryList} numberOfLines={2}>
            {note.title || "Untitled"}
          </Text>
        </View>

        <Text style={styles.buyMilkEggs} numberOfLines={3}>
          {note.content}
        </Text>

        <View style={styles.frame1}>
          <View style={styles.frame2}>
            <TouchableOpacity onPress={handleBookmark}>
              {isBookmarked ? (
                <BookmarkFilled width={24} height={24} style={styles.trailingicon2} />
              ) : (
                <BookmarkOutline width={24} height={24} style={styles.trailingicon2} />
              )}
            </TouchableOpacity>
            <ThreeDots width={24} height={24} style={styles.trailingicon2} />
          </View>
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
  note: {
    borderRadius: 10,
    borderStyle: "solid",
    borderColor: Color.colorDimgray,
    borderWidth: 1,
    padding: 12,
    overflow: "hidden",
    backgroundColor: Color.orangeDarkSurface,
  },
  gridCard: {
    flex: 1,
    margin: 8,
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
  cardMetadata: {
    minHeight: 22,
    gap: Gap.gap_md,
    paddingVertical: 16,
    backgroundColor: Color.orangeDarkSurface,
  },
  frameFlexBox: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  hoursAgo: {
    color: Color.orangeDarkTextSecondary,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontSize: FontSize.body_size,
    textAlign: "left",
    fontFamily: FontFamily.header5,
    fontWeight: "600",
  },
  groceryList: {
    fontSize: FontSize.header5_size,
    letterSpacing: -0.4,
    color: Color.orangeDarkTextHeading,
    fontFamily: FontFamily.header5,
    fontWeight: "600",
    textAlign: "left",
  },
  cardTitle: {
    minWidth: 99,
    alignSelf: "stretch",
  },
  buyMilkEggs: {
    color: Color.orangeDarkTextSecondary,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontSize: FontSize.body_size,
    fontFamily: FontFamily.body,
    textAlign: "left",
    alignSelf: "stretch",
  },
  frame1: {
    justifyContent: "flex-end",
    paddingTop: 8,
    flexDirection: "row",
    alignSelf: "stretch",
  },
  frame2: {
    flexDirection: "row",
    gap: Gap.gap_md,
  },
  trailingicon2: {
    color: Color.orangeDarkTextHeading,
  },
  pinIcon: {
    color: Color.orangeDarkTextHeading,
  },
  radioContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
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