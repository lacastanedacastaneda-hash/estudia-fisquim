"use client";

import type { ComponentType } from "react";
import type { ChoiceExercise } from "@/lib/choice";

export type VisualComponent = ComponentType<{ id: string; className?: string }>;

/** Enunciat (amb dibuix opcional) i opcions d'un exercici de resposta tancada. */
export default function ChoiceView(props: {
  exercise: ChoiceExercise;
  value: string | null;
  onChange: (id: string) => void;
  /** Ja s'ha corregit: no es pot canviar la resposta. */
  checked: boolean;
  Visual: VisualComponent;
}) {
  const { exercise, value, onChange, checked, Visual } = props;

  function state(id: string): "correct" | "wrong" | "selected" | "idle" {
    if (checked) {
      if (id === exercise.correctId) return "correct";
      if (id === value) return "wrong";
      return "idle";
    }
    return id === value ? "selected" : "idle";
  }

  const stateClass = {
    correct: "border-green-500 bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-200",
    wrong: "border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200",
    selected: "border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
    idle: "border-zinc-300 dark:border-zinc-700",
  };

  return (
    <div className="space-y-4">
      <div>
        {exercise.visual && (
          <Visual id={exercise.visual} className="mx-auto mb-3 h-36 w-36 text-zinc-900 dark:text-zinc-100" />
        )}
        <p className="text-lg">{exercise.prompt}</p>
      </div>

      {exercise.imageOptions ? (
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Opcions">
          {exercise.options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={value === o.id}
              aria-label={checked ? o.label : undefined}
              disabled={checked}
              onClick={() => onChange(o.id)}
              className={`rounded-xl border-2 p-2 ${stateClass[state(o.id)]} disabled:opacity-90`}
            >
              <Visual id={o.id} className="mx-auto h-24 w-24 text-zinc-900 dark:text-zinc-100" />
              {checked && <span className="mt-1 block text-sm font-medium">{o.label}</span>}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-2" role="group" aria-label="Opcions">
          {exercise.options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={value === o.id}
              disabled={checked}
              onClick={() => onChange(o.id)}
              className={`rounded-lg border px-3 py-2.5 text-left font-medium ${stateClass[state(o.id)]} disabled:opacity-90`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
