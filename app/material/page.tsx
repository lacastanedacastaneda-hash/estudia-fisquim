import type { Metadata } from "next";
import LabIcon from "@/components/LabIcon";
import ScoreBoard from "@/components/ScoreBoard";
import { LAB_ITEMS } from "@/lib/lab-material";
import LabQuiz from "./LabQuiz";

export const metadata: Metadata = {
  title: "Material de laboratori",
};

export default function LabMaterialPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Material de laboratori</h1>

      <details className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900" open>
        <summary className="cursor-pointer font-semibold">Explicació</summary>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          <p>
            Al laboratori cada instrument serveix per a una tasca. Cal saber reconèixer-lo pel{" "}
            <strong>dibuix</strong>, dir-ne el <strong>nom</strong> i saber <strong>per a què serveix</strong>.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Mesurar volums:</strong> la proveta (volum aproximat), la pipeta, la bureta i el matràs aforat
              (volums exactes).
            </li>
            <li>
              <strong>Barrejar i escalfar:</strong> got de precipitats, matràs Erlenmeyer, tub d&apos;assaig i bec
              Bunsen.
            </li>
            <li>
              <strong>Pesar:</strong> balança i vidre de rellotge.
            </li>
            <li>
              <strong>Preparar i separar:</strong> morter (triturar) i embut (filtrar o trasvasar).
            </li>
          </ul>
        </div>
      </details>

      <section aria-label="Material de laboratori" className="space-y-3">
        <h2 className="font-semibold">Instruments</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {LAB_ITEMS.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <LabIcon id={item.id} className="h-20 w-20 shrink-0 text-zinc-900 dark:text-zinc-100" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="text-zinc-700 dark:text-zinc-300">Serveix per {item.use}.</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ScoreBoard moduleId="material" />
      <LabQuiz />
    </div>
  );
}
