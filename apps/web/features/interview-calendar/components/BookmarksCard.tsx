"use client";

import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/DataState";
import { useInterviewCalendar } from "../context";
import type { InterviewBookmark } from "../types";

function formatDayLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Companion to <CalendarCard> — the bookmarks list for the selected day plus
// what's coming up. Sits directly below the calendar, right of Academic
// Overview.
export function BookmarksCard() {
  const { hydrated, selectedDate, bookmarksOn, upcoming, openForCreate, openForEdit, removeBookmark } =
    useInterviewCalendar();

  const dayBookmarks = bookmarksOn(selectedDate);

  return (
    <Card className="flex h-full flex-col gap-4">
      <CardHeader
        title={formatDayLabel(selectedDate)}
        description="Bookmarked interviews & assessments"
        action={
          <Button size="sm" variant="secondary" onClick={() => openForCreate(selectedDate)}>
            + Add
          </Button>
        }
      />

      {!hydrated ? (
        <p className="text-sm text-muted">Loading bookmarks…</p>
      ) : dayBookmarks.length === 0 ? (
        <EmptyState
          title="Nothing on this day"
          description="Select a date on the calendar and add an interview to bookmark it."
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {dayBookmarks.map((bookmark) => (
            <BookmarkRow
              key={bookmark.id}
              bookmark={bookmark}
              onEdit={() => openForEdit(bookmark)}
              onRemove={() => removeBookmark(bookmark.id)}
            />
          ))}
        </ul>
      )}

      {hydrated && upcoming.length > 0 && (
        <div className="mt-auto border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Upcoming</p>
          <ul className="flex flex-col gap-1.5">
            {upcoming.map((bookmark) => (
              <li key={bookmark.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-foreground">
                  <span className="font-medium">{bookmark.company}</span>
                  {bookmark.round ? ` · ${bookmark.round}` : ""}
                </span>
                <span className="shrink-0 text-muted">
                  {formatDayLabel(bookmark.date)}
                  {bookmark.time ? ` · ${bookmark.time}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function BookmarkRow({
  bookmark,
  onEdit,
  onRemove,
}: {
  bookmark: InterviewBookmark;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-border p-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium text-foreground">{bookmark.company}</p>
        <p className="text-sm text-muted">
          {[bookmark.round, bookmark.role, bookmark.time].filter(Boolean).join(" · ") || "Interview"}
        </p>
        {bookmark.location && <p className="truncate text-xs text-muted">{bookmark.location}</p>}
        {bookmark.note && <p className="mt-1 text-xs text-muted">{bookmark.note}</p>}
      </div>
      <div className="flex shrink-0 gap-2 self-start">
        <Button size="sm" variant="secondary" onClick={onEdit}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={onRemove}>
          Remove
        </Button>
      </div>
    </li>
  );
}
