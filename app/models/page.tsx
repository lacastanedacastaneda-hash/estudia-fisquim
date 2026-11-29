import type { Metadata } from "next";
import AtomModelIcon from "@/components/AtomModelIcon";
import ScoreBoard from "@/components/ScoreBoard";
import { ATOMIC_MODELS } from "@/lib/atomic-models";
import ModelsQuiz from "./ModelsQuiz";

export const metadata: Metadata = {
  title: "Models atòmics",
};

export default function AtomicModelsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Models atòmics</h1>

      <details className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900" open>
        <summary className="cursor-pointer font-semibold">Explicació</summary>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          <p>
            Al llarg de la història els científics han proposat <strong>models</strong> per explicar com és l&apos;àtom.
            Cada model millora l&apos;anterior perquè explica fets que l&apos;anterior no podia explicar.
          </p>
          <p>
            Cal saber el <strong>nom</strong>, l&apos;<strong>ordre</strong> (de més antic a més modern) i les{" "}
            <strong>característiques</strong> de cadascun.
          </p>
          <p className="rounded-lg bg-zinc-100 px-3 py-2 font-medium dark:bg-zinc-800">
            Dalton → Thomson → Rutherford → Bohr → Schrödinger
          </p>
        </div>
      </details>

      <section aria-label="Els cinc models" className="space-y-3">
        <h2 className="font-semibold">Els cinc models, per ordre</h2>
        <ol className="space-y-3">
          {ATOMIC_MODELS.map((m, i) => (
            <li
              key={m.id}
              className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <AtomModelIcon id={m.id} className="h-24 w-24 shrink-0 text-zinc-900 dark:text-zinc-100" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">
                  {i + 1}. Model de {m.name} <span className="font-normal text-zinc-500">({m.year})</span>
                </p>
                <p className="text-zinc-500">
                  {m.scientist}
                  {m.nickname ? ` · «${m.nickname}»` : ""}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-700 dark:text-zinc-300">
                  {m.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="mt-1 text-zinc-500">
                  <strong className="font-medium">Limitació:</strong> {m.limitation}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <ScoreBoard moduleId="models" />
      <ModelsQuiz />
    </div>
  );
}
