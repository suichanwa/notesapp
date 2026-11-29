export type ThemeAccent = "orange" | "grey" | "blue" | "green" | "yellow";

export type SortBy = "updatedAt" | "createdAt";

export type ViewMode = "grid" | "list";

export type NoteFilter = "all" | "pinned" | "saved" | "checklist";

export type TextAlign = "left" | "center" | "right";

export type NoteFontSize = "small" | "normal" | "large";

export interface TextStyleRange {
  start: number;
  end: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: string | null;
}

export interface NoteFormat {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  textAlign?: TextAlign;
  fontSize?: NoteFontSize;
  textColor?: string | null;
  cardColor?: string | null;
  blockSpans?: Record<number, TextStyleRange[]>;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
  isSaved: boolean;
  isLocked: boolean;
  isArchived: boolean;
  format?: NoteFormat;
}

export interface TodoItem {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  defaultViewMode: ViewMode;
  sortBy: SortBy;
  hideCompletedTodos: boolean;
  notificationsEnabled: boolean;
  lockPin: string | null;
}

export type RootStackParamList = {
  Home: undefined;
  CreateNote: { initialDate?: string; locked?: boolean } | undefined;
  ViewNote: { noteId: number };
  SelectItems: { initialNoteId?: number } | undefined;
  Calendar: undefined;
  Archive: undefined;
  Saved: undefined;
  Todos: undefined;
  Locked: undefined;
  Settings: undefined;
};
