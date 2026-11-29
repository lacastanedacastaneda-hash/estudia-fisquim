"use client";

import { useSyncExternalStore } from "react";

// Ajustos de l'aplicació, guardats a localStorage: mode de color, color de les
// targetes i si l'examen simulat està activat.

export type Theme = "auto" | "light" | "dark";
export type CardColor = "default" | "gris" | "blau" | "verd" | "rosa" | "groc" | "lila";

export type Settings = {
  theme: Theme;
  card: CardColor;
  examEnabled: boolean;
};

export const THEMES: { id: Theme; label: string }[] = [
  { id: "auto", label: "Automàtic" },
  { id: "light", label: "Clar" },
  { id: "dark", label: "Fosc" },
];

/** `swatch` és només el color de la mostra al menú d'ajustos. */
export const CARD_COLORS: { id: CardColor; label: string; swatch: string }[] = [
  { id: "default", label: "Per defecte", swatch: "#ffffff" },
  { id: "gris", label: "Gris", swatch: "#a1a1aa" },
  { id: "blau", label: "Blau", swatch: "#60a5fa" },
  { id: "verd", label: "Verd", swatch: "#4ade80" },
  { id: "rosa", label: "Rosa", swatch: "#f472b6" },
  { id: "groc", label: "Groc", swatch: "#facc15" },
  { id: "lila", label: "Lila", swatch: "#a78bfa" },
];

export const DEFAULT_SETTINGS: Settings = { theme: "auto", card: "default", examEnabled: true };

export const SETTINGS_KEY = "fisquim:settings:v1";

/** Llegeix els ajustos guardats; qualsevol valor absent o invàlid torna al valor per defecte. */
export function parseSettings(raw: string | null | undefined): Settings {
  try {
    const v: unknown = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== "object") return DEFAULT_SETTINGS;
    const o = v as Record<string, unknown>;
    return {
      theme: THEMES.some((t) => t.id === o.theme) ? (o.theme as Theme) : DEFAULT_SETTINGS.theme,
      card: CARD_COLORS.some((c) => c.id === o.card) ? (o.card as CardColor) : DEFAULT_SETTINGS.card,
      examEnabled: typeof o.examEnabled === "boolean" ? o.examEnabled : DEFAULT_SETTINGS.examEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Si s'ha de mostrar el mode fosc, segons l'ajust i el que prefereix el dispositiu. */
export function isDark(theme: Theme, systemPrefersDark: boolean): boolean {
  return theme === "dark" || (theme === "auto" && systemPrefersDark);
}

/** Aplica els ajustos a <html>: classe del mode fosc, color de targetes i examen. */
export function applySettings(s: Settings, systemPrefersDark: boolean, root: HTMLElement = document.documentElement) {
  root.classList.toggle("dark", isDark(s.theme, systemPrefersDark));
  if (s.card === "default") delete root.dataset.card;
  else root.dataset.card = s.card;
  if (s.examEnabled) delete root.dataset.exam;
  else root.dataset.exam = "off";
}

// Estat compartit. Si l'emmagatzematge no està disponible, els ajustos duren fins que es tanca la pàgina.

const listeners = new Set<() => void>();
let current: Settings | undefined;

function readStorage(): Settings {
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_KEY));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getSnapshot(): Settings {
  if (current === undefined) current = readStorage();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SETTINGS_KEY) {
      current = parseSettings(e.newValue);
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...getSnapshot(), ...patch };
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(current));
  } catch {
    // Sense emmagatzematge: només dura mentre la pàgina està oberta.
  }
  listeners.forEach((l) => l());
}

export function resetSettings() {
  updateSettings(DEFAULT_SETTINGS);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SETTINGS);
}
