import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Pushpin from "../../assets/push-pin.svg";
import ThreeDots from "../../assets/three-dots.svg";
import Bookmark from "../../assets/bookmark.svg";
import { Color, Padding, FontFamily, FontSize, Border, Gap } from "../styles/GlobalStyles";

const NoteCard = ({ note, isGridView, selectable, isSelected, onSelect }) => {
  return (
    <TouchableOpacity 
      onPress={() => selectable && onSelect && onSelect()}
      style={[
        styles.newsCardBorder,
        isGridView && styles.gridCard,
        isSelected && styles.selectedCard
      ]}
    >
      {selectable && (
        <View style={styles.radioContainer}>
          <View style={[
            styles.radioOuter,
            isSelected && styles.radioOuterSelected
          ]}>
            {isSelected && <View style={styles.radioInner} />}
          </View>
        </View>
      )}
      <View style={styles.cardLayout}>
        <View style={styles.cardMetadata}>
          <View style={styles.header}>
            <Text style={[styles.hoursAgo, styles.groceryTypo]}>
              {new Date(note.createdAt).toLocaleDateString()}
            </Text>
            {note.isPinned && <Pushpin style={styles.pushPinIcon} width={24} height={24} />}
          </View>
          
          <View style={styles.cardTitle}>
            <Text style={[styles.groceryList, styles.groceryTypo]} numberOfLines={2}>
              {note.title || "Untitled"}
            </Text>
          </View>
          
          <Text style={styles.noteContent} numberOfLines={3}>
            {note.content}
          </Text>

          <View style={styles.footer}>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton}>
                <ThreeDots width={20} height={20} color={Color.orangeDarkTextSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Bookmark 
                  width={20} 
                  height={20} 
                  color={note.isSaved ? Color.orangeDarkAccent : Color.orangeDarkTextSecondary} 
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  newsCardBorder: {
    padding: Padding.p_xs,
    borderWidth: 1,
    borderColor: Color.colorDimgray,
    borderStyle: "solid",
    backgroundColor: Color.orangeDarkSurface,
    borderRadius: Border.br_3xs,
    overflow: "hidden",
    flex: 1,
    margin: 4,
  },
  gridCard: {
    flex: 0.5,
  },
  cardLayout: {
    minHeight: 22,
    gap: Gap.gap_sm,
    paddingTop: Padding.p_base,
    backgroundColor: Color.orangeDarkSurface,
    alignSelf: "stretch",
  },
  cardMetadata: {
    zIndex: 0,
    minHeight: 22,
    gap: Gap.gap_sm,
    backgroundColor: Color.orangeDarkSurface,
    alignSelf: "stretch",
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hoursAgo: {
    color: Color.orangeDarkTextSecondary,
    fontFamily: FontFamily.header5,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontSize: FontSize.body_size,
  },
  groceryTypo: {
    fontFamily: FontFamily.header5,
    textAlign: "left",
    fontWeight: "600",
  },
  cardTitle: {
    minWidth: 99,
    alignItems: "flex-start",
    marginBottom: 8,
  },
  groceryList: {
    letterSpacing: -0.4,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    overflow: "hidden",
    flex: 1,
  },
  noteContent: {
    color: Color.orangeDarkTextSecondary,
    fontFamily: FontFamily.body,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontSize: FontSize.body_size,
    textAlign: "left",
    alignSelf: "stretch",
    overflow: "hidden",
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  pushPinIcon: {
    opacity: 0.4,
  },
  selectedCard: {
    borderColor: Color.orangeDarkAccent,
    borderWidth: 2,
  },
  radioContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 2,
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