"use client";

import { useEffect, useRef, useState } from "react";
import {
  CARD_COLORS,
  THEMES,
  applySettings,
  resetSettings,
  updateSettings,
  useSettings,
} from "@/lib/settings";

/** Botó d'ajustos (a dalt a la dreta) amb el seu panell. També aplica els ajustos a la pàgina. */
export default function SettingsMenu() {
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Aplica els ajustos a <html> i, en mode automàtic, segueix els canvis del dispositiu.
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => applySettings(settings, query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [settings]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Ajustos"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" aria-hidden="true" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-label="Ajustos"
            className="absolute right-4 top-full z-50 mt-1 w-[min(20rem,calc(100vw-2rem))] space-y-5 rounded-xl border border-zinc-200 bg-card p-4 text-sm text-zinc-900 shadow-lg dark:border-zinc-700 dark:text-zinc-100"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Ajustos</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Tanca
              </button>
            </div>

            <fieldset>
              <legend className="font-semibold">Color del fons</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={settings.theme === t.id}
                    onClick={() => updateSettings({ theme: t.id })}
                    className={`rounded-lg border px-2 py-2 font-medium ${
                      settings.theme === t.id
                        ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : "border-zinc-300 dark:border-zinc-700"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-zinc-500">«Automàtic» segueix el mode del teu dispositiu.</p>
            </fieldset>

            <fieldset>
              <legend className="font-semibold">Color de les targetes</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {CARD_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={settings.card === c.id}
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => updateSettings({ card: c.id })}
                    className={`h-9 w-9 rounded-full border-2 ${
                      settings.card === c.id ? "border-blue-500 ring-2 ring-blue-300" : "border-zinc-300 dark:border-zinc-600"
                    }`}
                    style={{ backgroundColor: c.swatch }}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Ara: {CARD_COLORS.find((c) => c.id === settings.card)?.label}.
              </p>
            </fieldset>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">Examen simulat</p>
                <p className="text-xs text-zinc-500">Si el desactives, s&apos;amaga de la portada.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.examEnabled}
                aria-label="Examen simulat"
                onClick={() => updateSettings({ examEnabled: !settings.examEnabled })}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  settings.examEnabled ? "bg-blue-600" : "bg-zinc-300 dark:bg-zinc-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                    settings.examEnabled ? "left-[1.375rem]" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={resetSettings}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Torna als valors per defecte
            </button>
          </div>
        </>
      )}
    </>
  );
}
