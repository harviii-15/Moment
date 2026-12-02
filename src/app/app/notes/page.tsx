"use client";

import React, { useState } from "react";
import { Pin, Plus, Trash2 } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  IconTile,
  SteelButton,
} from "@/components/ui/primitives";

export default function NotesPage() {
  const { notes, addNote, updateNote, deleteNote } = useMoment();
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? "");
  const [serifMode, setSerifMode] = useState(false);

  const activeNote = notes.find((n) => n.id === selectedId) ?? notes[0] ?? null;

  const handleNew = () => {
    const created = addNote("Untitled Note", "", "Journal");
    setSelectedId(created.id);
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">Quiet writing space</p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Notes
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <GlassButton
            type="button"
            onClick={() => setSerifMode((v) => !v)}
            className={cn(serifMode && "border-gold/40 text-gold-light")}
          >
            <span className="font-serif italic text-[15px]">Aa</span>{" "}
            {serifMode ? "Serif Accent On" : "Serif Accent"}
          </GlassButton>
          <SteelButton onClick={handleNew}>
            <Plus className="h-4 w-4" /> New Note
          </SteelButton>
        </div>
      </div>

      {/* Quiet Two-Pane Editor */}
      <div className="grid min-h-[540px] grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left List */}
        <GlassCard variant="flat" className="space-y-2 p-4 lg:col-span-4">
          {notes
            .slice()
            .sort((a, b) => Number(b.pinned) - Number(a.pinned))
            .map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={cn(
                    "w-full rounded-[18px] border p-3.5 text-left transition",
                    isSelected
                      ? "glass-card border-gold/35"
                      : "border-transparent hover:border-white/[0.07] hover:bg-white/[0.03]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[14px] font-medium text-text">
                      {note.title}
                    </p>
                    {note.pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-gold-light" />}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12px] text-text-secondary">
                    {note.content || "Empty note..."}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] text-text-tertiary">
                    {note.tag}
                  </span>
                </button>
              );
            })}
        </GlassCard>

        {/* Right Editor */}
        <GlassCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
          {activeNote ? (
            <>
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <GlassInput
                    value={activeNote.tag}
                    onChange={(e) =>
                      updateNote(activeNote.id, { tag: e.target.value })
                    }
                    className="w-40 rounded-full py-1 text-[12px]"
                    aria-label="Note tag"
                  />

                  <div className="flex items-center gap-2">
                    <IconTile
                      size="sm"
                      onClick={() =>
                        updateNote(activeNote.id, { pinned: !activeNote.pinned })
                      }
                      ariaLabel="Pin note"
                      className={activeNote.pinned ? "border-gold/40 text-gold-light" : ""}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </IconTile>
                    <IconTile
                      size="sm"
                      onClick={() => deleteNote(activeNote.id)}
                      ariaLabel="Delete note"
                      className="hover:text-priority-high"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconTile>
                  </div>
                </div>

                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) =>
                    updateNote(activeNote.id, { title: e.target.value })
                  }
                  placeholder="Note title..."
                  className={cn(
                    "w-full bg-transparent text-[30px] font-light tracking-[-0.02em] text-text focus:outline-none",
                    serifMode ? "font-serif italic text-[36px]" : "font-display"
                  )}
                />

                <textarea
                  value={activeNote.content}
                  onChange={(e) =>
                    updateNote(activeNote.id, { content: e.target.value })
                  }
                  placeholder="Write without clutter..."
                  rows={14}
                  className="mt-5 w-full resize-none bg-transparent text-[15px] leading-relaxed text-text/85 placeholder:text-text-tertiary focus:outline-none"
                />
              </div>

              <p className="border-t border-white/[0.06] pt-3 text-[11.5px] text-text-tertiary tabular-nums">
                Last edited {new Date(activeNote.updatedAt).toLocaleDateString()}
              </p>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-[14px] text-text-secondary">
              Select or create a note to start writing.
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
