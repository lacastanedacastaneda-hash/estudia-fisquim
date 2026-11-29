import type { Metadata } from "next";
import ScoreBoard from "@/components/ScoreBoard";
import SolutionsApp from "./SolutionsApp";

export const metadata: Metadata = {
  title: "Dissolucions i concentració",
};

export default function SolutionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dissolucions i concentració</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Dos apartats, cadascun amb el seu color: tria&apos;n un per veure la teoria i fer exercicis.
      </p>
      <ScoreBoard moduleId="dissolucions" />
      <SolutionsApp />
    </div>
  );
}
