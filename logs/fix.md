# Resolved Issues Log

- [x] Fixed `Menu.tsx` web-only `react-icons/md` runtime crash and replaced with `@expo/vector-icons` (`MaterialIcons`).
- [x] Fixed bottom scroll cutoff for >6 notes by adding proper `FlatList` bottom clearance under FAB and `TabBar`.
- [x] Fixed menu outside-tap dismissal using a full-screen `Modal` backdrop `Pressable`.
- [x] Fixed `Grid View` / `List View` menu toggle label to dynamically reflect the active layout mode.
- [x] Fixed `Settings` header title horizontal alignment using balanced header side slots.
- [x] Fixed `SavedScreen` broken bottom navigation by wiring shared `TabBar` across primary tabs.
- [x] Replaced array-index selection with stable `note.id`-based selection across `SelectItems`, `ArchiveScreen`, and `SavedScreen`.
- [x] Fixed immediate Pin/Save/Lock badge updates and smart toggling in `SelectItems`.
- [x] Fixed `CalendarBody` nested `FlatList`-inside-`ScrollView` warning by using `FlatList` with `ListHeaderComponent`.
- [x] Fixed `SearchBar` status-bar overlap and missing close button wiring.
- [x] Fixed `"0 minutes ago"` relative timestamps (`"Just now"`).
- [x] Fixed white-flash screen transitions by wrapping `NavigationContainer` with dynamic theme colors, `detachInactiveScreens={false}`, and `SystemUI.setBackgroundColorAsync`.
- [x] Replaced placeholder `TodosScreen`, `LockedScreen`, and `SettingsScreen` with complete implementations.
