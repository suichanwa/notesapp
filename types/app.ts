export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  isPinned?: boolean;
  isSaved?: boolean;
  isLocked?: boolean;
  isArchived?: boolean;
}

export type RootStackParamList = {
  HomeScreen: undefined;
  SelectItems: { mode: "edit" } | undefined;
  ArchiveScreen: undefined;
  CalendarScreen: undefined;
  SavedScreen: undefined;
  SettingsScreen: undefined;
  TodosScreen: undefined;
  LockedScreen: undefined;
  CreateNote: undefined;
  ViewNote: { note: Note };
};
