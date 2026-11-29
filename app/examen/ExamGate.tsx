"use client";

import type { ReactNode } from "react";
import { updateSettings, useSettings } from "@/lib/settings";

/** Mostra l'examen només si no s'ha desactivat als ajustos. */
export default function ExamGate({ children }: { children: ReactNode }) {
  const { examEnabled } = useSettings();
  if (examEnabled) return <>{children}</>;
  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-card p-4 dark:border-zinc-800">
      <p className="font-semibold">L&apos;examen simulat està desactivat.</p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Pots tornar-lo a activar des dels ajustos (la roda a dalt a la dreta) o amb aquest botó.
      </p>
      <button
        type="button"
        onClick={() => updateSettings({ examEnabled: true })}
        className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700"
      >
        Activa l&apos;examen simulat
      </button>
    </div>
  );
}
