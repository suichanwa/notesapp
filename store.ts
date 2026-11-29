import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AppSettings,
  Note,
  NoteAttachment,
  NoteFormat,
  TodoItem,
  ViewMode,
} from "./types/app";
import { deriveNoteTitle, toggleChecklistLine } from "./util/noteUtils";

const LEGACY_NOTES_KEY = "notes";
const NOTES_STORAGE_KEY = "@notesapp_notes_v1";
const TODOS_STORAGE_KEY = "@notesapp_todos_v1";
const SETTINGS_STORAGE_KEY = "@notesapp_settings_v1";

const DEFAULT_SETTINGS: AppSettings = {
  defaultViewMode: "grid",
  sortBy: "updatedAt",
  hideCompletedTodos: false,
  notificationsEnabled: true,
  lockPin: null,
};

interface CreateNoteInput {
  title: string;
  content: string;
  createdAt?: string;
  isPinned?: boolean;
  isSaved?: boolean;
  isLocked?: boolean;
  isArchived?: boolean;
  format?: NoteFormat;
  attachments?: NoteAttachment[];
}

interface UpdateNoteInput {
  title?: string;
  content?: string;
  isPinned?: boolean;
  isSaved?: boolean;
  isLocked?: boolean;
  isArchived?: boolean;
  format?: NoteFormat;
  attachments?: NoteAttachment[];
}

interface NotesContextValue {
  notes: Note[];
  todos: TodoItem[];
  settings: AppSettings;
  viewMode: ViewMode;
  isLoaded: boolean;
  isLockedUnlocked: boolean;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  addNote: (input: CreateNoteInput) => Note;
  updateNote: (id: number, patch: UpdateNoteInput) => void;
  deleteNotesByIds: (ids: number[]) => void;
  toggleNoteField: (
    id: number,
    field: "isPinned" | "isSaved" | "isLocked" | "isArchived"
  ) => void;
  batchToggleNoteField: (
    ids: number[],
    field: "isPinned" | "isSaved" | "isLocked" | "isArchived",
    forceValue?: boolean
  ) => void;
  toggleNoteChecklistLine: (noteId: number, lineIndex: number) => void;
  addTodo: (text: string) => TodoItem | null;
  updateTodo: (id: number, text: string) => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
  clearCompletedTodos: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  clearArchivedNotes: () => void;
  unlockLockedSession: () => void;
  lockLockedSession: () => void;
  getNoteById: (id: number) => Note | undefined;
}

const NotesContext = createContext<NotesContextValue | null>(null);

function normalizeNote(raw: Partial<Note>, fallbackIndex: number): Note {
  const now = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === "string" && raw.createdAt ? raw.createdAt : now;
  const updatedAt =
    typeof raw.updatedAt === "string" && raw.updatedAt
      ? raw.updatedAt
      : createdAt;
  const content = typeof raw.content === "string" ? raw.content : "";
  const title = deriveNoteTitle(
    typeof raw.title === "string" ? raw.title : "",
    content
  );

  return {
    id: typeof raw.id === "number" ? raw.id : Date.now() + fallbackIndex,
    title,
    content,
    createdAt,
    updatedAt,
    isPinned: Boolean(raw.isPinned),
    isSaved: Boolean(raw.isSaved),
    isLocked: Boolean(raw.isLocked),
    isArchived: Boolean(raw.isArchived),
    format: raw.format,
    attachments: Array.isArray(raw.attachments) ? raw.attachments : undefined,
  };
}

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [viewMode, setViewModeState] = useState<ViewMode>("grid");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLockedUnlocked, setIsLockedUnlocked] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [storedNotes, legacyNotes, storedTodos, storedSettings] =
          await Promise.all([
            AsyncStorage.getItem(NOTES_STORAGE_KEY),
            AsyncStorage.getItem(LEGACY_NOTES_KEY),
            AsyncStorage.getItem(TODOS_STORAGE_KEY),
            AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
          ]);

        if (!active) return;

        const rawNotesJson = storedNotes ?? legacyNotes;
        if (rawNotesJson) {
          const parsed: unknown = JSON.parse(rawNotesJson);
          if (Array.isArray(parsed)) {
            const normalized = parsed.map((item, idx) =>
              normalizeNote(item as Partial<Note>, idx)
            );
            setNotes(normalized);
            if (!storedNotes && legacyNotes) {
              AsyncStorage.setItem(
                NOTES_STORAGE_KEY,
                JSON.stringify(normalized)
              ).catch(() => {});
            }
          }
        }

        if (storedTodos) {
          const parsedTodos: unknown = JSON.parse(storedTodos);
          if (Array.isArray(parsedTodos)) {
            setTodos(parsedTodos as TodoItem[]);
          }
        }

        if (storedSettings) {
          const parsedSettings = JSON.parse(
            storedSettings
          ) as Partial<AppSettings>;
          const merged: AppSettings = {
            ...DEFAULT_SETTINGS,
            ...parsedSettings,
          };
          setSettings(merged);
          setViewModeState(merged.defaultViewMode);
        }
      } catch (err) {
        console.warn("Failed to hydrate notes store:", err);
      } finally {
        if (active) setIsLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const persistNotes = useCallback((next: Note[]) => {
    AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next)).catch((err) =>
      console.warn("Failed to persist notes:", err)
    );
  }, []);

  const persistTodos = useCallback((next: TodoItem[]) => {
    AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(next)).catch((err) =>
      console.warn("Failed to persist todos:", err)
    );
  }, []);

  const persistSettings = useCallback((next: AppSettings) => {
    AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next)).catch(
      (err) => console.warn("Failed to persist settings:", err)
    );
  }, []);

  // Persist chosen view mode permanently so it never resets back
  const setViewMode = useCallback(
    (mode: ViewMode) => {
      setViewModeState(mode);
      setSettings((prev) => {
        if (prev.defaultViewMode === mode) return prev;
        const next: AppSettings = { ...prev, defaultViewMode: mode };
        persistSettings(next);
        return next;
      });
    },
    [persistSettings]
  );

  const toggleViewMode = useCallback(() => {
    setViewModeState((prevMode) => {
      const nextMode: ViewMode = prevMode === "grid" ? "list" : "grid";
      setSettings((prevSettings) => {
        const nextSettings: AppSettings = {
          ...prevSettings,
          defaultViewMode: nextMode,
        };
        persistSettings(nextSettings);
        return nextSettings;
      });
      return nextMode;
    });
  }, [persistSettings]);

  const addNote = useCallback(
    (input: CreateNoteInput): Note => {
      const now = new Date().toISOString();
      const createdAt = input.createdAt ?? now;
      const newNote: Note = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        title: deriveNoteTitle(input.title, input.content),
        content: input.content,
        createdAt,
        updatedAt: now,
        isPinned: Boolean(input.isPinned),
        isSaved: Boolean(input.isSaved),
        isLocked: Boolean(input.isLocked),
        isArchived: Boolean(input.isArchived),
        format: input.format,
        attachments:
          input.attachments && input.attachments.length > 0
            ? input.attachments
            : undefined,
      };
      setNotes((prev) => {
        const next = [newNote, ...prev];
        persistNotes(next);
        return next;
      });
      return newNote;
    },
    [persistNotes]
  );

  const updateNote = useCallback(
    (id: number, patch: UpdateNoteInput) => {
      const now = new Date().toISOString();
      setNotes((prev) => {
        const next = prev.map((note) => {
          if (note.id !== id) return note;
          const nextContent =
            patch.content !== undefined ? patch.content : note.content;
          const rawTitle = patch.title !== undefined ? patch.title : note.title;
          return {
            ...note,
            ...patch,
            title: deriveNoteTitle(rawTitle, nextContent),
            content: nextContent,
            updatedAt: now,
          };
        });
        persistNotes(next);
        return next;
      });
    },
    [persistNotes]
  );

  const deleteNotesByIds = useCallback(
    (ids: number[]) => {
      const idSet = new Set(ids);
      setNotes((prev) => {
        const next = prev.filter((note) => !idSet.has(note.id));
        persistNotes(next);
        return next;
      });
    },
    [persistNotes]
  );

  const toggleNoteField = useCallback(
    (
      id: number,
      field: "isPinned" | "isSaved" | "isLocked" | "isArchived"
    ) => {
      setNotes((prev) => {
        const next = prev.map((note) => {
          if (note.id !== id) return note;
          const nextVal = !note[field];
          return {
            ...note,
            [field]: nextVal,
            ...(field === "isArchived" && nextVal ? { isPinned: false } : {}),
          };
        });
        persistNotes(next);
        return next;
      });
    },
    [persistNotes]
  );

  const batchToggleNoteField = useCallback(
    (
      ids: number[],
      field: "isPinned" | "isSaved" | "isLocked" | "isArchived",
      forceValue?: boolean
    ) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      setNotes((prev) => {
        const targets = prev.filter((note) => idSet.has(note.id));
        const allCurrentlyTrue =
          targets.length > 0 && targets.every((note) => Boolean(note[field]));
        const nextValue =
          forceValue !== undefined ? forceValue : !allCurrentlyTrue;

        const next = prev.map((note) => {
          if (!idSet.has(note.id)) return note;
          return {
            ...note,
            [field]: nextValue,
            ...(field === "isArchived" && nextValue
              ? { isPinned: false }
              : {}),
          };
        });
        persistNotes(next);
        return next;
      });
    },
    [persistNotes]
  );

  const toggleNoteChecklistLine = useCallback(
    (noteId: number, lineIndex: number) => {
      const now = new Date().toISOString();
      setNotes((prev) => {
        const next = prev.map((note) => {
          if (note.id !== noteId) return note;
          return {
            ...note,
            content: toggleChecklistLine(note.content, lineIndex),
            updatedAt: now,
          };
        });
        persistNotes(next);
        return next;
      });
    },
    [persistNotes]
  );

  const addTodo = useCallback(
    (text: string): TodoItem | null => {
      const trimmed = text.trim();
      if (!trimmed) return null;
      const now = new Date().toISOString();
      const item: TodoItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: trimmed,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      setTodos((prev) => {
        const next = [item, ...prev];
        persistTodos(next);
        return next;
      });
      return item;
    },
    [persistTodos]
  );

  const updateTodo = useCallback(
    (id: number, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setTodos((prev) => {
        const next = prev.map((todo) =>
          todo.id === id ? { ...todo, text: trimmed, updatedAt: now } : todo
        );
        persistTodos(next);
        return next;
      });
    },
    [persistTodos]
  );

  const toggleTodo = useCallback(
    (id: number) => {
      const now = new Date().toISOString();
      setTodos((prev) => {
        const next = prev.map((todo) =>
          todo.id === id
            ? { ...todo, completed: !todo.completed, updatedAt: now }
            : todo
        );
        persistTodos(next);
        return next;
      });
    },
    [persistTodos]
  );

  const deleteTodo = useCallback(
    (id: number) => {
      setTodos((prev) => {
        const next = prev.filter((todo) => todo.id !== id);
        persistTodos(next);
        return next;
      });
    },
    [persistTodos]
  );

  const clearCompletedTodos = useCallback(() => {
    setTodos((prev) => {
      const next = prev.filter((todo) => !todo.completed);
      persistTodos(next);
      return next;
    });
  }, [persistTodos]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next: AppSettings = { ...prev, ...patch };
        persistSettings(next);
        if (patch.defaultViewMode) {
          setViewModeState(patch.defaultViewMode);
        }
        return next;
      });
    },
    [persistSettings]
  );

  const clearArchivedNotes = useCallback(() => {
    setNotes((prev) => {
      const next = prev.filter((note) => !note.isArchived);
      persistNotes(next);
      return next;
    });
  }, [persistNotes]);

  const unlockLockedSession = useCallback(() => setIsLockedUnlocked(true), []);
  const lockLockedSession = useCallback(() => setIsLockedUnlocked(false), []);

  const getNoteById = useCallback(
    (id: number) => notes.find((note) => note.id === id),
    [notes]
  );

  const value = useMemo<NotesContextValue>(
    () => ({
      notes,
      todos,
      settings,
      viewMode,
      isLoaded,
      isLockedUnlocked,
      setViewMode,
      toggleViewMode,
      addNote,
      updateNote,
      deleteNotesByIds,
      toggleNoteField,
      batchToggleNoteField,
      toggleNoteChecklistLine,
      addTodo,
      updateTodo,
      toggleTodo,
      deleteTodo,
      clearCompletedTodos,
      updateSettings,
      clearArchivedNotes,
      unlockLockedSession,
      lockLockedSession,
      getNoteById,
    }),
    [
      notes,
      todos,
      settings,
      viewMode,
      isLoaded,
      isLockedUnlocked,
      setViewMode,
      toggleViewMode,
      addNote,
      updateNote,
      deleteNotesByIds,
      toggleNoteField,
      batchToggleNoteField,
      toggleNoteChecklistLine,
      addTodo,
      updateTodo,
      toggleTodo,
      deleteTodo,
      clearCompletedTodos,
      updateSettings,
      clearArchivedNotes,
      unlockLockedSession,
      lockLockedSession,
      getNoteById,
    ]
  );

  return React.createElement(NotesContext.Provider, { value }, children);
};

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) {
    throw new Error("useNotes must be used within a NotesProvider");
  }
  return ctx;
}
