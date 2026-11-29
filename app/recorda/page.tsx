import type { Metadata } from "next";
import RecordaApp from "./RecordaApp";

export const metadata: Metadata = {
  title: "Recorda!",
};

export default function RecordaPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Recorda!</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Tres coses que et serviran a tots els temes i a tots els exàmens: el mètode científic, com resoldre un problema i
        com fer un gràfic.
      </p>
      <RecordaApp />
    </div>
  );
}
