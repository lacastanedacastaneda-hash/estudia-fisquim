import type { Metadata } from "next";
import ScoreBoard from "@/components/ScoreBoard";
import UnitsApp from "./UnitsApp";

export const metadata: Metadata = {
  title: "Conversió d'unitats",
};

export default function UnitsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Conversió d&apos;unitats</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Cinc apartats, cadascun amb el seu color: tria&apos;n un per veure la teoria i fer exercicis.
      </p>
      <ScoreBoard moduleId="unitats" />
      <UnitsApp />
    </div>
  );
}
