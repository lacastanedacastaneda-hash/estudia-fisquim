"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Historial dels últims exàmens simulats, guardat a localStorage. Si
// l'emmagatzematge no està disponible, es manté només en memòria.

export type ExamAttempt = {
  /** Data ISO de quan es va acabar. */
  date: string;
  correct: number;
  total: number;
  grade: number;
  seconds: number;
};

const KEY = "fisquim:exams:v1";
const EMPTY = "[]";
const MAX_ATTEMPTS = 10;
const listeners = new Set<() => void>();
let cache: string | undefined;

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function getRaw(): string {
  if (cache === undefined) cache = readStorage() ?? EMPTY;
  return cache;
}

function setRaw(value: string) {
  cache = value;
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // Sense emmagatzematge: l'historial dura fins que es tanca la pàgina.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = e.newValue ?? EMPTY;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const isAttempt = (a: unknown): a is ExamAttempt => {
  if (!a || typeof a !== "object") return false;
  const x = a as Record<string, unknown>;
  return (
    typeof x.date === "string" &&
    [x.correct, x.total, x.grade, x.seconds].every((n) => typeof n === "number" && Number.isFinite(n))
  );
};

/** Llegeix l'historial guardat (més recent primer), ignorant el que no sigui vàlid. */
export function parseHistory(raw: string): ExamAttempt[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isAttempt).slice(0, MAX_ATTEMPTS) : [];
  } catch {
    return [];
  }
}

export function addAttempt(attempt: ExamAttempt) {
  setRaw(JSON.stringify([attempt, ...parseHistory(getRaw())].slice(0, MAX_ATTEMPTS)));
}

export function useExamHistory() {
  const raw = useSyncExternalStore(subscribe, getRaw, () => EMPTY);
  const attempts = useMemo(() => parseHistory(raw), [raw]);
  const clear = useCallback(() => setRaw(EMPTY), []);
  return { attempts, clear };
}
