import type { InterviewBookmark } from "./types";

// Frontend-only persistence for interview bookmarks. Auth/login is still mocked
// (see CLAUDE.md — mock student auth only), so there is no per-student server
// store to write to yet. Bookmarks live in the browser until a backend module
// is introduced; the read/write helpers are isolated here so that swap is a
// one-file change.
const STORAGE_KEY = "placivo:interview-bookmarks:v1";

export function readBookmarks(): InterviewBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBookmark);
  } catch {
    return [];
  }
}

export function writeBookmarks(bookmarks: InterviewBookmark[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Storage unavailable (private mode / quota exceeded) — the caller keeps
    // the in-memory copy, so the current session still works.
  }
}

function isBookmark(value: unknown): value is InterviewBookmark {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.company === "string" &&
    typeof record.date === "string"
  );
}
