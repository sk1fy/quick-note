"use client";

import { useState, useEffect } from "react";
import {
  Save,
  Download,
  ChevronDown,
  PenLine,
  FileText,
  FileCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { saveNote, getNote } from "@/lib/storage";
import type { Note } from "@/lib/types";

interface NoteEditorProps {
  activeId: string | null;
  onNotesChange: (notes: Note[]) => void;
}

/** Берёт первую строку или первые 50 символов контента как название */
function deriveTitle(content: string): string {
  const firstLine = content.trim().split("\n")[0] ?? "";
  return firstLine.slice(0, 50).trim() || "Без названия";
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function NoteEditor({ activeId, onNotesChange }: NoteEditorProps) {
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);

  // Load note when activeId changes
  useEffect(() => {
    if (activeId) {
      const note = getNote(activeId);
      if (note) {
        setContent(note.content);
        setSaved(false);
      }
    } else {
      setContent("");
      setSaved(false);
    }
  }, [activeId]);

  function handleSave() {
    if (!activeId) return;
    const title = deriveTitle(content);
    const updated = saveNote({
      id: activeId,
      title,
      content,
      createdAt: getNote(activeId)?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    onNotesChange(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleExport(format: "txt" | "md") {
    const title = deriveTitle(content);
    const safeTitle = title.replace(/[^a-zA-Zа-яА-Я0-9\s\-_]/g, "").replace(/\s+/g, "_");
    const ext = format === "md" ? "md" : "txt";
    const text = format === "md" ? `# ${title}\n\n${content}` : `${title}\n\n${content}`;
    downloadFile(text, `${safeTitle}.${ext}`, "text/plain;charset=utf-8");
  }

  // Empty state
  if (!activeId) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
        <PenLine className="mb-3 size-12 opacity-20" />
        <p className="text-sm">Выберите заметку или создайте новую</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {saved && <span className="text-green-500">✓ Сохранено</span>}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="xs" onClick={handleSave}>
            <Save className="size-3.5" />
            Сохранить
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={!content.trim()}
              render={
                <Button variant="ghost" size="xs" disabled={!content.trim()}>
                  <Download className="size-3.5" />
                  Экспорт
                  <ChevronDown className="size-3" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="min-w-[180px]">
              <DropdownMenuItem onClick={() => handleExport("txt")}>
                <FileText className="size-3.5" />
                Сохранить как .txt
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("md")}>
                <FileCode className="size-3.5" />
                Сохранить как .md
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator />

      {/* Editor body */}
      <div className="flex flex-1 flex-col p-4">
        <Textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setSaved(false);
          }}
          placeholder="Начните писать..."
          className="min-h-0 flex-1 resize-none border-0 bg-transparent text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/40"
        />
      </div>
    </div>
  );
}
