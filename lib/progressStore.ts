"use client";

import { useCallback, useSyncExternalStore } from "react";

interface ChapterProgressState {
  bookmarkedIds: string[];
  masteredIds: string[];
}

const STORAGE_PREFIX = "pyq_monograph_v1_";
const EMPTY_STATE: ChapterProgressState = {
  bookmarkedIds: [],
  masteredIds: [],
};

const listeners = new Set<() => void>();
const snapshotCache = new Map<
  string,
  { raw: string | null; parsed: ChapterProgressState }
>();

function emitChange() {
  for (const fn of listeners) fn();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(chapterKey: string): ChapterProgressState {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${chapterKey}`);
    const cached = snapshotCache.get(chapterKey);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    if (!raw) {
      snapshotCache.set(chapterKey, { raw: null, parsed: EMPTY_STATE });
      return EMPTY_STATE;
    }
    const parsedRaw = JSON.parse(raw) as Partial<ChapterProgressState>;
    const parsed: ChapterProgressState = {
      bookmarkedIds: Array.isArray(parsedRaw.bookmarkedIds)
        ? parsedRaw.bookmarkedIds
        : [],
      masteredIds: Array.isArray(parsedRaw.masteredIds)
        ? parsedRaw.masteredIds
        : [],
    };
    snapshotCache.set(chapterKey, { raw, parsed });
    return parsed;
  } catch {
    return EMPTY_STATE;
  }
}

function getServerSnapshot(): ChapterProgressState {
  return EMPTY_STATE;
}

const subscribeNoop = () => () => {};

export function useChapterProgress(chapterKey: string) {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const state = useSyncExternalStore(
    subscribe,
    () => getSnapshot(chapterKey),
    getServerSnapshot
  );

  const persist = useCallback(
    (next: ChapterProgressState) => {
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(`${STORAGE_PREFIX}${chapterKey}`, raw);
        snapshotCache.set(chapterKey, { raw, parsed: next });
        emitChange();
      } catch {
        // Ignore storage quota issues gracefully
      }
    },
    [chapterKey]
  );

  const toggleBookmark = useCallback(
    (id: string) => {
      const current = getSnapshot(chapterKey);
      const exists = current.bookmarkedIds.includes(id);
      const bookmarkedIds = exists
        ? current.bookmarkedIds.filter((x) => x !== id)
        : [...current.bookmarkedIds, id];
      persist({ ...current, bookmarkedIds });
    },
    [chapterKey, persist]
  );

  const toggleMastered = useCallback(
    (id: string) => {
      const current = getSnapshot(chapterKey);
      const exists = current.masteredIds.includes(id);
      const masteredIds = exists
        ? current.masteredIds.filter((x) => x !== id)
        : [...current.masteredIds, id];
      persist({ ...current, masteredIds });
    },
    [chapterKey, persist]
  );

  return {
    hydrated,
    bookmarkedSet: new Set(state.bookmarkedIds),
    masteredSet: new Set(state.masteredIds),
    toggleBookmark,
    toggleMastered,
  };
}
