# Notes App

Offline-first React Native (Expo SDK 52) Notes & To-Do application built from the Figma design specification.

## Features

- **Notes Workspace**: Grid and List views, live search, pin-to-top sorting, sort by time edited or time created, and quick filters (All, Pinned, Saved, With Checklists).
- **Rich Note Editor**:
  - Auto-generates headings from the first words of the note body when left empty (fallback `Untitled`).
  - Interactive checklist rows (checking dims text to secondary + strikethrough; removing via toolbar toggle or Backspace).
  - Text formatting drawer: Bold, Italic, Underline, Strikethrough, Headings, Bullet Lists, Quotes, Text Alignment (Left/Center/Right), Font Size (S/M/L), Text Color, and Note Card Tint.
  - Undo / Redo history stack with inactive button states.
  - Unsaved-changes confirmation on back navigation and quick-options drawer (Pin, Save, Lock, Archive, Word/Char stats, Delete).
- **To-Dos**: Standalone task management (add, edit, complete, delete, hide completed, clear completed) plus live-synced checklists extracted from active notes.
- **Locked Vault**: 4-digit PIN setup & keypad unlock screen protecting private locked notes, with quick vault lock and dedicated locked note creation.
- **Saved & Archived**: Full search, bulk selection by note ID, unsave/unarchive, and delete confirmations.
- **Calendar View**: Month/year jump picker, prev/next month navigation, Today shortcut, note date indicators, per-day note list, and pre-dated note creation.
- **5 Color Themes × Dark & Light Modes**: Orange, Grey, Green, Blue, and Yellow palettes persisted in `AsyncStorage`.
- **Settings**: Theme switcher, default layout & sort order, Hide Completed To-Dos toggle, Notifications toggle, Vault PIN management, Clear Archive, About, and Version info.

## Scripts

```bash
npm install
npx tsc --noEmit
npm run start
```
