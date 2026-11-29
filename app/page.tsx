import Link from "next/link";
import { GROUPS, MODULES, type ModuleGroup } from "@/lib/modules";

// Colors dels grans apartats. Les classes s'escriuen senceres perquè Tailwind les detecti.
const STYLES: Record<ModuleGroup, { title: string; bar: string; card: string; soft: string }> = {
  recorda: {
    title: "text-sky-600 dark:text-sky-300",
    bar: "border-sky-500",
    card: "border-sky-200 hover:border-sky-500 dark:border-sky-900 dark:hover:border-sky-500",
    soft: "bg-sky-50 dark:bg-sky-950/40",
  },
  teoria: {
    title: "text-green-700 dark:text-green-300",
    bar: "border-green-600",
    card: "border-green-200 hover:border-green-600 dark:border-green-900 dark:hover:border-green-500",
    soft: "bg-green-50 dark:bg-green-950/40",
  },
  practica: {
    title: "text-fuchsia-700 dark:text-fuchsia-300",
    bar: "border-fuchsia-600",
    card: "border-fuchsia-200 hover:border-fuchsia-600 dark:border-fuchsia-900 dark:hover:border-fuchsia-500",
    soft: "bg-fuchsia-50 dark:bg-fuchsia-950/40",
  },
  examen: {
    title: "text-indigo-700 dark:text-indigo-300",
    bar: "border-indigo-600",
    card: "border-indigo-200 hover:border-indigo-600 dark:border-indigo-900 dark:hover:border-indigo-500",
    soft: "bg-indigo-50 dark:bg-indigo-950/40",
  },
};

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Física i Química · 3r d&apos;ESO</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Tria un tema i practica amb exercicis aleatoris corregits pas a pas.
        </p>
      </div>

      {GROUPS.map((g) => {
        const style = STYLES[g.id];
        const modules = MODULES.filter((m) => m.group === g.id);
        return (
          <section key={g.id} data-exam-only={g.id === "examen" ? "" : undefined} aria-labelledby={`grup-${g.id}`} className={`space-y-3 rounded-xl border-l-4 pl-3 ${style.bar}`}>
            <div className={`rounded-lg px-3 py-2 ${style.soft}`}>
              <h2 id={`grup-${g.id}`} className={`text-xl font-bold ${style.title}`}>
                {g.title}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{g.description}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {modules.map((m) => {
                const content = (
                  <>
                    <h3 className="font-semibold">{m.title}</h3>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{m.description}</p>
                    {!m.available && (
                      <span className="mt-2 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800">
                        Properament
                      </span>
                    )}
                  </>
                );
                const base = "block h-full rounded-xl border p-4";
                return (
                  <li key={m.id}>
                    {m.available ? (
                      <Link href={m.href} className={`${base} bg-card ${style.card}`}>
                        {content}
                      </Link>
                    ) : (
                      <div
                        aria-disabled="true"
                        className={`${base} border-dashed border-zinc-200 opacity-60 dark:border-zinc-800`}
                      >
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
