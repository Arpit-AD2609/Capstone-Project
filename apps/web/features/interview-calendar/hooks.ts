"use client";

import { useCallback, useEffect, useState } from "react";
import { readBookmarks, writeBookmarks } from "./storage";
import type { BookmarkInput, InterviewBookmark } from "./types";

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `bm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function sortBookmarks(list: InterviewBookmark[]): InterviewBookmark[] {
  return [...list].sort((a, b) =>
    `${a.date}T${a.time ?? "99:99"}`.localeCompare(`${b.date}T${b.time ?? "99:99"}`),
  );
}

export interface UseInterviewBookmarks {
  bookmarks: InterviewBookmark[];
  hydrated: boolean;
  addBookmark: (input: BookmarkInput) => void;
  updateBookmark: (id: string, input: BookmarkInput) => void;
  removeBookmark: (id: string) => void;
}

export function useInterviewBookmarks(): UseInterviewBookmarks {
  const [bookmarks, setBookmarks] = useState<InterviewBookmark[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // localStorage is client-only — hydrate after mount so SSR markup matches.
  useEffect(() => {
    setBookmarks(sortBookmarks(readBookmarks()));
    setHydrated(true);
  }, []);

  const mutate = useCallback((updater: (prev: InterviewBookmark[]) => InterviewBookmark[]) => {
    setBookmarks((prev) => {
      const next = sortBookmarks(updater(prev));
      writeBookmarks(next);
      return next;
    });
  }, []);

  const addBookmark = useCallback(
    (input: BookmarkInput) => mutate((prev) => [...prev, { ...input, id: makeId() }]),
    [mutate],
  );

  const updateBookmark = useCallback(
    (id: string, input: BookmarkInput) =>
      mutate((prev) => prev.map((item) => (item.id === id ? { ...input, id } : item))),
    [mutate],
  );

  const removeBookmark = useCallback(
    (id: string) => mutate((prev) => prev.filter((item) => item.id !== id)),
    [mutate],
  );

  return { bookmarks, hydrated, addBookmark, updateBookmark, removeBookmark };
}
