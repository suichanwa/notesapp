import { Note, NoteFilter, SortBy } from "../types/app";
import { NOTE_CARD_TINTS } from "../screens/styles/GlobalStyles";

const CHECKBOX_UNCHECKED_RE = /^-\s*\[\s*\]\s*/;
const CHECKBOX_CHECKED_RE = /^-\s*\[[xX]\]\s*/;

export interface ParsedLine {
  index: number;
  raw: string;
  type: "checkbox" | "heading" | "bullet" | "quote" | "table" | "text";
  checked?: boolean;
  text: string;
}

export function parseContentLines(content: string): ParsedLine[] {
  if (!content) return [];
  return content.split("\n").map((raw, index) => {
    if (raw.startsWith("[table] ")) {
      return {
        index,
        raw,
        type: "table",
        text: raw.slice(8),
      };
    }
    if (CHECKBOX_CHECKED_RE.test(raw)) {
      return {
        index,
        raw,
        type: "checkbox",
        checked: true,
        text: raw.replace(CHECKBOX_CHECKED_RE, ""),
      };
    }
    if (CHECKBOX_UNCHECKED_RE.test(raw)) {
      return {
        index,
        raw,
        type: "checkbox",
        checked: false,
        text: raw.replace(CHECKBOX_UNCHECKED_RE, ""),
      };
    }
    if (raw.startsWith("# ")) {
      return {
        index,
        raw,
        type: "heading",
        text: raw.slice(2),
      };
    }
    if (raw.startsWith("> ")) {
      return {
        index,
        raw,
        type: "quote",
        text: raw.slice(2),
      };
    }
    if (raw.startsWith("• ") || raw.startsWith("- ")) {
      return {
        index,
        raw,
        type: "bullet",
        text: raw.slice(2),
      };
    }
    return { index, raw, type: "text", text: raw };
  });
}

export function deriveNoteTitle(title: string, content: string): string {
  const trimmedTitle = title.trim();
  if (trimmedTitle.length > 0) {
    return trimmedTitle;
  }

  const lines = parseContentLines(content);
  const firstMeaningful = lines.find((line) => line.text.trim().length > 0);
  if (!firstMeaningful) {
    return "Untitled";
  }

  const cleaned = firstMeaningful.text
    .replace(/[*_~`]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 6)
    .join(" ");

  if (!cleaned) {
    return "Untitled";
  }

  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}...` : cleaned;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return diffMin === 1 ? "1 min ago" : `${diffMin} mins ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return diffHr === 1 ? "1 hr ago" : `${diffHr} hrs ago`;
  }
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) {
    return diffDays === 1 ? "Yesterday" : `${diffDays} days ago`;
  }

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

export function getChecklistStats(content: string): {
  total: number;
  completed: number;
} {
  const lines = parseContentLines(content);
  let total = 0;
  let completed = 0;
  for (const line of lines) {
    if (line.type === "checkbox") {
      total += 1;
      if (line.checked) completed += 1;
    }
  }
  return { total, completed };
}

export function toggleChecklistLine(content: string, lineIndex: number): string {
  const lines = content.split("\n");
  if (lineIndex < 0 || lineIndex >= lines.length) return content;

  const target = lines[lineIndex];
  if (CHECKBOX_CHECKED_RE.test(target)) {
    lines[lineIndex] = target.replace(CHECKBOX_CHECKED_RE, "- [ ] ");
  } else if (CHECKBOX_UNCHECKED_RE.test(target)) {
    lines[lineIndex] = target.replace(CHECKBOX_UNCHECKED_RE, "- [x] ");
  }
  return lines.join("\n");
}

export function resolveNoteCardBackground(
  cardColor: string | null | undefined,
  isDark: boolean,
  fallbackSurface: string
): string {
  if (!cardColor) return fallbackSurface;
  const preset = NOTE_CARD_TINTS.find(
    (item) => item.dark === cardColor || item.light === cardColor || item.label === cardColor
  );
  if (preset) {
    return (isDark ? preset.dark : preset.light) ?? fallbackSurface;
  }
  return cardColor;
}

export function sortAndFilterNotes(
  notes: Note[],
  options: {
    sortBy: SortBy;
    filter?: NoteFilter;
    searchQuery?: string;
    includeArchived?: boolean;
    includeLocked?: boolean;
    onlyArchived?: boolean;
    onlySaved?: boolean;
    onlyLocked?: boolean;
  }
): Note[] {
  const query = (options.searchQuery ?? "").trim().toLowerCase();

  const filtered = notes.filter((note) => {
    if (options.onlyArchived) {
      if (!note.isArchived) return false;
    } else if (!options.includeArchived && note.isArchived) {
      return false;
    }

    if (options.onlyLocked) {
      if (!note.isLocked) return false;
    } else if (!options.includeLocked && note.isLocked) {
      return false;
    }

    if (options.onlySaved && !note.isSaved) {
      return false;
    }

    if (options.filter === "pinned" && !note.isPinned) return false;
    if (options.filter === "saved" && !note.isSaved) return false;
    if (options.filter === "checklist") {
      const stats = getChecklistStats(note.content);
      if (stats.total === 0) return false;
    }

    if (query) {
      const inTitle = note.title.toLowerCase().includes(query);
      const inContent = note.content.toLowerCase().includes(query);
      if (!inTitle && !inContent) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    const timeA = new Date(
      options.sortBy === "createdAt" ? a.createdAt : a.updatedAt
    ).getTime();
    const timeB = new Date(
      options.sortBy === "createdAt" ? b.createdAt : b.updatedAt
    ).getTime();
    return timeB - timeA;
  });
}

export interface ExtractedNoteTodo {
  noteId: number;
  noteTitle: string;
  lineIndex: number;
  text: string;
  completed: boolean;
}

export function extractNoteTodos(notes: Note[]): ExtractedNoteTodo[] {
  const items: ExtractedNoteTodo[] = [];
  for (const note of notes) {
    if (note.isArchived || note.isLocked) continue;
    const lines = parseContentLines(note.content);
    for (const line of lines) {
      if (line.type === "checkbox" && line.text.trim().length > 0) {
        items.push({
          noteId: note.id,
          noteTitle: note.title,
          lineIndex: line.index,
          text: line.text.trim(),
          completed: Boolean(line.checked),
        });
      }
    }
  }
  return items;
}
