import { StyleSheet } from "react-native";
import { Color, Padding, FontFamily, Gap, FontSize } from "./GlobalStyles";

const styles = StyleSheet.create({
  barBg: {
    backgroundColor: Color.orangeDarkBg,
    overflow: "hidden",
  },
  iconSpaceBlock: {
    paddingBottom: Padding.p_5xs,
    paddingTop: Padding.p_5xs,
    width: 80,
    flexDirection: "row",
  },
  notesTypo: {
    fontFamily: FontFamily.screenHeader,
    textAlign: "center",
    color: Color.orangeDarkTextHeading,
    fontWeight: "600",
  },
  mainContentPosition: {
    zIndex: 1,
    gap: Gap.gap_sm,
    alignItems: "center",
  },
  addNotesPana1ParentPosition: {
    zIndex: 0,
    alignItems: "center",
  },
  archiveTypo: {
    lineHeight: 15,
    fontSize: FontSize.captions_size,
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0
  },
  navigationBar: {
    justifyContent: "space-between",
    paddingHorizontal: Padding.p_base,
    paddingVertical: Padding.p_9xs,
    alignItems: "center",
    flexDirection: "row",
    alignSelf: "stretch",
    overflow: "hidden",
    flex: 1,
  },
  headerNavigationBarWithTit: {
    height: 104,
    zIndex: 2,
    alignSelf: "stretch",
    overflow: "hidden",
  },
  addNote: {
    lineHeight: 23,
    color: "#fff",
    fontFamily: FontFamily.captions,
    fontWeight: "500",
    textAlign: "left",
    fontSize: FontSize.action_size,
  },
  floatingActionButtonAtom: {
    right: 16,
    bottom: 16,
    shadowColor: "rgba(0, 0, 0, 0.08)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 7,
    elevation: 7,
    shadowOpacity: 1,
    borderRadius: 74,
    backgroundColor: Color.orangeDarkAccent,
    paddingLeft: Padding.p_base,
    paddingTop: Padding.p_base,
    paddingRight: 24,
    paddingBottom: Padding.p_base,
    justifyContent: "center",
    flexDirection: "row",
    position: "absolute",
  },
  plusIcon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  nothingHere: {
    fontSize: 24,
    letterSpacing: -0.6,
    textAlign: "center",
    alignSelf: "stretch",
  },
  thereAreNo: {
    fontSize: FontSize.body_size,
    letterSpacing: -0.1,
    lineHeight: 20,
    fontFamily: FontFamily.body,
    color: Color.orangeDarkTextSecondary,
    textAlign: "center",
    alignSelf: "stretch",
  },
  nothingHereParent: {
    width: 221,
    gap: Gap.gap_sm,
    alignItems: "center",
  },
  addNotesPana1Parent: {
    paddingHorizontal: 0,
    paddingVertical: 32,
    justifyContent: "center",
    gap: Gap.gap_md,
  },
  mainContent: {
    height: 672,
    minHeight: 672,
    alignSelf: "stretch",
  },
  icon: {
    height: 24,24
    width: 24,
    overflow: "hidden",
  },
  iconWithMargin: {
    height: 24,
    width: 24,
    overflow: "hidden",
    marginLeft: 24, // Add margin to create space between icons
  },
  notes1: {
    color: Color.orangeDarkAccent,
  },
  tab1: {
    height: 60,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  archive: {
    color: Color.orangeDarkTextSecondary,
  },
  archive1: {
    color: Color.orangeDarkTextSecondary,
  },
  archive2: {
    color: Color.orangeDarkTextSecondary,
  },
  tabs: {
    flexDirection: "row",
    alignSelf: "stretch",
    marginBottom: 10,
  },
  bottomTabBarWithLabels: {
    paddingTop: Padding.p_9xs,
    gap: 4,
    justifyContent: "flex-end",
    alignSelf: "stretch",
    overflow: "hidden",
    backgroundColor: Color.orangeDarkBg,
    paddingBottom: 10,
  },
  emptyNotes: {
    width: "100%",
    minHeight: 852,
    overflow: "hidden",
    flex: 1,
  },
});

export default styles;