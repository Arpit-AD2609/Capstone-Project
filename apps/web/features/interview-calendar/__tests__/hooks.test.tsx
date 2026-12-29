import { describe, it, expect, beforeEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useInterviewBookmarks } from "../hooks";
import { readBookmarks } from "../storage";

describe("useInterviewBookmarks", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adds a bookmark and persists it to localStorage", async () => {
    const { result } = renderHook(() => useInterviewBookmarks());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addBookmark({ company: "Acme Corp", date: "2026-09-10", round: "Technical Interview" });
    });

    expect(result.current.bookmarks).toHaveLength(1);
    expect(result.current.bookmarks[0]).toMatchObject({ company: "Acme Corp", date: "2026-09-10" });
    expect(readBookmarks()).toHaveLength(1);
  });

  it("keeps bookmarks sorted by date then time", async () => {
    const { result } = renderHook(() => useInterviewBookmarks());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.addBookmark({ company: "Later", date: "2026-09-20" });
      result.current.addBookmark({ company: "Earlier AM", date: "2026-09-10", time: "09:00" });
      result.current.addBookmark({ company: "Earlier PM", date: "2026-09-10", time: "15:00" });
    });

    expect(result.current.bookmarks.map((b) => b.company)).toEqual(["Earlier AM", "Earlier PM", "Later"]);
  });

  it("updates and removes a bookmark by id", async () => {
    const { result } = renderHook(() => useInterviewBookmarks());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => result.current.addBookmark({ company: "Acme", date: "2026-09-10" }));
    const id = result.current.bookmarks[0].id;

    act(() => result.current.updateBookmark(id, { company: "Acme Renamed", date: "2026-09-11" }));
    expect(result.current.bookmarks[0]).toMatchObject({ id, company: "Acme Renamed", date: "2026-09-11" });

    act(() => result.current.removeBookmark(id));
    expect(result.current.bookmarks).toHaveLength(0);
    expect(readBookmarks()).toHaveLength(0);
  });

  it("ignores malformed persisted data", async () => {
    window.localStorage.setItem("placivo:interview-bookmarks:v1", '{"not":"an array"}');
    const { result } = renderHook(() => useInterviewBookmarks());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.bookmarks).toEqual([]);
  });
});
