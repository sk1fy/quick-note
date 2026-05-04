"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Trash2, FileText, StickyNote, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";
import { deleteNote, updateNoteTitle } from "@/lib/storage";
import type { Note } from "@/lib/types";

const MONTHS = [
  "янв.", "фев.", "мар.", "апр.", "мая", "июн.",
  "июл.", "авг.", "сен.", "окт.", "ноя.", "дек.",
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${day} ${month} ${h}:${m}`;
}

interface NotesSidebarProps {
  notes: Note[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDeleteAll: () => void;
  onNotesChange: (notes: Note[]) => void;
}

export function NotesSidebar({
  notes,
  activeId,
  onSelect,
  onNew,
  onDeleteAll,
  onNotesChange,
}: NotesSidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    const updated = deleteNote(id);
    onNotesChange(updated);
  }

  function startEditing(id: string, currentTitle: string) {
    setEditingId(id);
    setEditTitle(currentTitle);
  }

  function finishEditing() {
    if (editingId) {
      const newTitle = editTitle.trim() || "Без названия";
      const updated = updateNoteTitle(editingId, newTitle);
      onNotesChange(updated);
    }
    setEditingId(null);
    setEditTitle("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      finishEditing();
    } else if (e.key === "Escape") {
      setEditingId(null);
      setEditTitle("");
    }
  }

  return (
    <div className="flex h-full flex-col border-r bg-muted/30">
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-1.5">
          <StickyNote className="size-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Заметки</span>
          {notes.length > 0 && (
            <span className="text-xs text-muted-foreground">({notes.length})</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="ghost" size="icon-xs">
                  <Plus className="size-3.5" />
                </Button>
              }
              onClick={onNew}
            />
            <TooltipContent>Новая заметка</TooltipContent>
          </Tooltip>
          <ThemeToggle />
        </div>
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <FileText className="mb-2 size-8 text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground">Нет заметок</p>
            <Button variant="ghost" size="xs" onClick={onNew} className="mt-2">
              <Plus className="size-3" /> Создать
            </Button>
          </div>
        ) : (
          <div className="p-1">
            {notes.map((note) => (
              <div
                key={note.id}
                className={`group flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-accent ${
                  activeId === note.id ? "bg-accent font-medium" : ""
                }`}
              >
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => !editingId && onSelect(note.id)}
                >
                  {editingId === note.id ? (
                    <input
                      ref={inputRef}
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={finishEditing}
                      onKeyDown={handleKeyDown}
                      className="w-full bg-background px-1 text-sm outline-none"
                    />
                  ) : (
                    <div className="truncate">{note.title || "Без названия"}</div>
                  )}
                  <div className="truncate text-[11px] text-muted-foreground">
                    {formatDate(note.updatedAt)}
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    className="rounded p-1 opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditing(note.id, note.title);
                    }}
                    type="button"
                  >
                    <Pencil className="size-3 text-muted-foreground" />
                  </button>
                  <button
                    className="rounded p-1 opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100"
                    onClick={(e) => handleDelete(note.id, e)}
                    type="button"
                  >
                    <Trash2 className="size-3 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {notes.length > 0 && (
        <>
          <Separator />
          <div className="p-2">
            <Button
              variant="ghost"
              size="xs"
              className="w-full justify-start text-xs text-muted-foreground hover:text-destructive"
              onClick={onDeleteAll}
            >
              <Trash2 className="size-3" />
              Удалить все заметки
            </Button>
          </div>
        </>
      )}
    </div>
  );
}