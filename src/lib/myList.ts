"use client";

import { useCallback, useSyncExternalStore } from "react";

// "My List" and thumbs-up, kept in this browser only (localStorage). A tiny
// external store so every card, the open title and the row stay in step.
function createIdStore(key: string) {
  const EMPTY: string[] = [];
  let ids: string[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): string[] => {
    if (ids) return ids;
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      ids = Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string") : [];
    } catch {
      ids = [];
    }
    return ids;
  };
  const emit = () => listeners.forEach((l) => l());
  const onStorage = (e: StorageEvent) => {
    if (e.key !== key) return;
    ids = null;
    emit();
  };

  return {
    subscribe(listener: () => void) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    read,
    readServer: () => EMPTY,
    toggle(id: string) {
      const now = read();
      ids = now.includes(id) ? now.filter((v) => v !== id) : [id, ...now];
      try {
        localStorage.setItem(key, JSON.stringify(ids));
      } catch {
        /* private mode: the list lasts for this visit */
      }
      emit();
    },
  };
}

const listStore = createIdStore("nf-list");
const likeStore = createIdStore("nf-likes");

function useIdStore(store: ReturnType<typeof createIdStore>) {
  const ids = useSyncExternalStore(store.subscribe, store.read, store.readServer);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, has, toggle: store.toggle };
}

export const useMyList = () => useIdStore(listStore);
export const useLikes = () => useIdStore(likeStore);
