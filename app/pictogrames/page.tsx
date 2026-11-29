import type { Metadata } from "next";
import PictogramIcon from "@/components/PictogramIcon";
import ScoreBoard from "@/components/ScoreBoard";
import { PICTOGRAMS } from "@/lib/pictograms";
import PictogramQuiz from "./PictogramQuiz";

export const metadata: Metadata = {
  title: "Pictogrames de seguretat",
};

export default function PictogramsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Pictogrames de seguretat</h1>

      <details className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900" open>
        <summary className="cursor-pointer font-semibold">Explicació</summary>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          <p>
            Els <strong>pictogrames de seguretat</strong> són dibuixos negres dins d&apos;un rombe amb la vora vermella
            que hi ha a les etiquetes dels productes químics. Avisen del <strong>perill</strong> principal del producte
            i ajuden a saber quina <strong>precaució</strong> cal prendre.
          </p>
          <p>
            Hi ha <strong>9 pictogrames</strong>. Aprèn el dibuix, el nom i què significa cadascun.
          </p>
        </div>
      </details>

      <section aria-label="Els 9 pictogrames" className="space-y-3">
        <h2 className="font-semibold">Els 9 pictogrames</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PICTOGRAMS.map((p) => (
            <li
              key={p.id}
              className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <PictogramIcon id={p.id} className="h-20 w-20 shrink-0" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">{p.name}</p>
                <p className="text-zinc-700 dark:text-zinc-300">{p.meaning}</p>
                <p className="mt-1 text-zinc-500">
                  <strong className="font-medium">Precaució:</strong> {p.precaution}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ScoreBoard moduleId="pictogrames" />
      <PictogramQuiz />
    </div>
  );
}
