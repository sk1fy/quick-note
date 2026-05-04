"use client";

import { useState, useCallback, useEffect } from "react";
import { NotesSidebar } from "@/components/notes-sidebar";
import { NoteEditor } from "@/components/note-editor";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getNotes, deleteAllNotes, saveNote, generateId } from "@/lib/storage";
import type { Note } from "@/lib/types";

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  // Load notes from sessionStorage on mount
  useEffect(() => {
    const loaded = getNotes();
    setNotes(loaded);
    if (loaded.length > 0) {
      setActiveId(loaded[0].id);
    }
  }, []);

  function handleNew() {
    const id = generateId();
    const updated = saveNote({
      id,
      title: "",
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setNotes(updated);
    setActiveId(id);
  }

  function handleDeleteAll() {
    const updated = deleteAllNotes();
    setNotes(updated);
    setActiveId(null);
    setDeleteAllOpen(false);
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Left sidebar — 280px */}
      <div className="w-[280px] shrink-0">
        <NotesSidebar
          notes={notes}
          activeId={activeId}
          onSelect={setActiveId}
          onNew={handleNew}
          onDeleteAll={() => setDeleteAllOpen(true)}
          onNotesChange={setNotes}
        />
      </div>

      {/* Right editor — flex-1 */}
      <div className="flex-1">
        <NoteEditor activeId={activeId} onNotesChange={setNotes} />
      </div>

      {/* Delete all confirmation */}
      <Dialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить все заметки?</DialogTitle>
            <DialogDescription>
              Это действие нельзя отменить. Все {notes.length} замет(ок/ки) будут безвозвратно удалены.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAllOpen(false)}>
              Отмена
            </Button>
            <Button variant="destructive" onClick={handleDeleteAll}>
              Удалить всё
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
