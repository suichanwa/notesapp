import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Pushpin from "../../assets/push-pin.svg";
import { Color, Padding, FontFamily, FontSize, Border, Gap } from "../styles/GlobalStyles";

const NoteCard = ({ note, isGridView, selectable, isSelected, onSelect, archive }) => {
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
          <View style={styles.frame1}>
            <Text style={[styles.hoursAgo, styles.groceryTypo]}>
              {new Date().toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.cardTitle}>
            <Text style={[styles.groceryList, styles.groceryTypo]} numberOfLines={2}>
              {note.title || "Untitled"}
            </Text>
          </View>
          <Text style={styles.buyMilkEggs} numberOfLines={3}>
            {note.content}
          </Text>
          <View style={styles.frame2}>
            {note.isPinned && <Pushpin style={styles.pushPinIcon} width={24} height={24} />}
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
    paddingTop: Padding.p_base,
    backgroundColor: Color.orangeDarkSurface,
    alignSelf: "stretch",
  },
  frame1: {
    alignItems: "center",
    flexDirection: "row",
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
    alignItems: "center",
    flexDirection: "row",
    alignSelf: "stretch",
  },
  groceryList: {
    letterSpacing: -0.4,
    color: Color.orangeDarkTextHeading,
    fontSize: FontSize.header5_size,
    overflow: "hidden",
    flex: 1,
  },
  buyMilkEggs: {
    color: Color.orangeDarkTextSecondary,
    fontFamily: FontFamily.body,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontSize: FontSize.body_size,
    textAlign: "left",
    alignSelf: "stretch",
    overflow: "hidden",
  },
  frame2: {
    justifyContent: "flex-end",
    paddingTop: Padding.p_5xs,
    flexDirection: "row",
    alignSelf: "stretch",
  },
  pushPinIcon: {
    opacity: 0.4,
  },
  newsTwoCardMediumHorizonta: {
    paddingLeft: Padding.p_base,
    paddingRight: Padding.p_5xs,
  },
  newsTwoCardMediumHorizonta1: {
    paddingRight: Padding.p_base,
    paddingLeft: Padding.p_5xs,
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
  },
  selectedCard: {
    borderColor: Color.orangeDarkAccent,
    borderWidth: 2,
  }
});

export default NoteCard;