"use client";

import type { ChoiceOption } from "@/lib/choice";

/**
 * Ordena elements tocant-los en ordre: cada toc afegeix l'element a la
 * seqüència; «Desfés» treu l'últim.
 */
export default function OrderField(props: {
  label: string;
  items: ChoiceOption[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled: boolean;
}) {
  const { items, value, onChange, disabled } = props;
  const labelOf = (id: string) => items.find((i) => i.id === id)?.label ?? id;
  const remaining = items.filter((i) => !value.includes(i.id));

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">{props.label}</legend>

      <ol className="min-h-12 space-y-1.5 rounded-lg border border-dashed border-zinc-300 p-2 dark:border-zinc-700">
        {value.length === 0 && <li className="px-1 py-1 text-sm text-zinc-500">Toca els models en ordre.</li>}
        {value.map((id, i) => (
          <li key={id} className="flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 dark:bg-blue-950">
            <span className="font-semibold tabular-nums text-blue-700 dark:text-blue-300">{i + 1}.</span>
            <span className="font-medium">{labelOf(id)}</span>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-2 gap-2">
        {remaining.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange([...value, item.id])}
            className="rounded-lg border border-zinc-300 px-3 py-2.5 font-medium disabled:opacity-70 dark:border-zinc-700"
          >
            {item.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={disabled || value.length === 0}
        onClick={() => onChange(value.slice(0, -1))}
        className="rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        Desfés l&apos;últim
      </button>
    </fieldset>
  );
}
