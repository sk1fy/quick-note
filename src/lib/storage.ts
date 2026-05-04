import type { Note } from "./types";

const STORAGE_KEY = "quick-notes";

function readNotes(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeNotes(notes: Note[]): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function getNotes(): Note[] {
  return readNotes();
}

export function getNote(id: string): Note | undefined {
  return readNotes().find((n) => n.id === id);
}

export function saveNote(note: Note): Note[] {
  const notes = readNotes();
  const idx = notes.findIndex((n) => n.id === note.id);
  if (idx >= 0) {
    notes[idx] = { ...note, updatedAt: new Date().toISOString() };
  } else {
    notes.unshift({
      ...note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  writeNotes(notes);
  return notes;
}

export function deleteNote(id: string): Note[] {
  const notes = readNotes().filter((n) => n.id !== id);
  writeNotes(notes);
  return notes;
}

export function updateNoteTitle(id: string, title: string): Note[] {
  const notes = readNotes();
  const idx = notes.findIndex((n) => n.id === id);
  if (idx >= 0) {
    notes[idx] = { ...notes[idx], title, updatedAt: new Date().toISOString() };
    writeNotes(notes);
  }
  return notes;
}

export function deleteAllNotes(): Note[] {
  writeNotes([]);
  return [];
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
