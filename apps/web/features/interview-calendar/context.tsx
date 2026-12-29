"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { InputField, SelectField, TextareaField } from "@/components/FormField";
import { toIsoDate } from "@/components/MonthCalendar";
import { useInterviewBookmarks } from "./hooks";
import type { BookmarkInput, InterviewBookmark } from "./types";

const ROUND_OPTIONS = [
  { value: "", label: "—" },
  { value: "Online Assessment", label: "Online Assessment" },
  { value: "Technical Interview", label: "Technical Interview" },
  { value: "HR Interview", label: "HR Interview" },
  { value: "Group Discussion", label: "Group Discussion" },
  { value: "Pre-Placement Talk", label: "Pre-Placement Talk" },
  { value: "Other", label: "Other" },
];

const EMPTY_FORM: BookmarkInput = { company: "", date: "" };

interface InterviewCalendarContextValue {
  bookmarks: InterviewBookmark[];
  hydrated: boolean;
  markers: Record<string, number>;
  view: { year: number; month: number };
  setView: (view: { year: number; month: number }) => void;
  selectedDate: string;
  setSelectedDate: (iso: string) => void;
  todayIso: string;
  bookmarksOn: (iso: string) => InterviewBookmark[];
  upcoming: InterviewBookmark[];
  openForCreate: (date?: string) => void;
  openForEdit: (bookmark: InterviewBookmark) => void;
  removeBookmark: (id: string) => void;
}

const InterviewCalendarContext = createContext<InterviewCalendarContextValue | null>(null);

export function useInterviewCalendar(): InterviewCalendarContextValue {
  const ctx = useContext(InterviewCalendarContext);
  if (!ctx) throw new Error("useInterviewCalendar must be used within <InterviewCalendarProvider>");
  return ctx;
}

export function InterviewCalendarProvider({ children }: { children: React.ReactNode }) {
  const { bookmarks, hydrated, addBookmark, updateBookmark, removeBookmark } = useInterviewBookmarks();

  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today);
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BookmarkInput>(EMPTY_FORM);

  const markers = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const bookmark of bookmarks) counts[bookmark.date] = (counts[bookmark.date] ?? 0) + 1;
    return counts;
  }, [bookmarks]);

  const bookmarksOn = useCallback(
    (iso: string) => bookmarks.filter((bookmark) => bookmark.date === iso),
    [bookmarks],
  );

  const upcoming = useMemo(
    () => bookmarks.filter((bookmark) => bookmark.date >= todayIso).slice(0, 6),
    [bookmarks, todayIso],
  );

  const openForCreate = useCallback(
    (date?: string) => {
      setEditingId(null);
      setForm({ ...EMPTY_FORM, date: date ?? selectedDate });
      setIsOpen(true);
    },
    [selectedDate],
  );

  const openForEdit = useCallback((bookmark: InterviewBookmark) => {
    setEditingId(bookmark.id);
    setForm({
      company: bookmark.company,
      role: bookmark.role,
      round: bookmark.round,
      date: bookmark.date,
      time: bookmark.time,
      location: bookmark.location,
      note: bookmark.note,
    });
    setIsOpen(true);
  }, []);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.company.trim() || !form.date) return;
    const payload: BookmarkInput = {
      company: form.company.trim(),
      role: form.role?.trim() || undefined,
      round: form.round || undefined,
      date: form.date,
      time: form.time || undefined,
      location: form.location?.trim() || undefined,
      note: form.note?.trim() || undefined,
    };
    if (editingId) updateBookmark(editingId, payload);
    else addBookmark(payload);
    setSelectedDate(payload.date);
    setView({ year: Number(payload.date.slice(0, 4)), month: Number(payload.date.slice(5, 7)) - 1 });
    setIsOpen(false);
  }

  const value: InterviewCalendarContextValue = {
    bookmarks,
    hydrated,
    markers,
    view,
    setView,
    selectedDate,
    setSelectedDate,
    todayIso,
    bookmarksOn,
    upcoming,
    openForCreate,
    openForEdit,
    removeBookmark,
  };

  return (
    <InterviewCalendarContext.Provider value={value}>
      {children}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingId ? "Edit Interview" : "Add Interview"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Company"
            required
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
          />
          <InputField
            label="Role"
            value={form.role ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          />
          <SelectField
            label="Round"
            options={ROUND_OPTIONS}
            value={form.round ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, round: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
            <InputField
              label="Time"
              type="time"
              value={form.time ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
            />
          </div>
          <InputField
            label="Location / Link"
            value={form.location ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          />
          <TextareaField
            label="Note"
            value={form.note ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          />
          <div className="flex gap-2">
            <Button type="submit">{editingId ? "Save Changes" : "Add Interview"}</Button>
            {editingId && (
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  removeBookmark(editingId);
                  setIsOpen(false);
                }}
              >
                Delete
              </Button>
            )}
          </div>
        </form>
      </Modal>
    </InterviewCalendarContext.Provider>
  );
}
