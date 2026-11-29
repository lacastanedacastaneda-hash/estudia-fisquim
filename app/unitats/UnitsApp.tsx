"use client";

import { useState, type ReactNode } from "react";
import ClientOnly from "@/components/ClientOnly";
import { Example, formulaBox } from "@/components/Explanation";
import QuizCard from "@/components/quiz/QuizCard";
import { ChoiceField } from "@/components/quiz/fields";
import { useQuiz } from "@/components/quiz/useQuiz";
import {
  EMPTY_UNIT_ANSWERS,
  PREFIXES,
  UNIT_SECTIONS,
  answerUnit,
  correctUnitExercise,
  generateUnitExercise,
  powerText,
  quantityText,
  targetUnitText,
  type SectionId,
  type UnitExercise,
} from "@/lib/units";

// Cada apartat té el seu color. Les classes s'escriuen senceres perquè Tailwind les detecti.
const COLORS: Record<
  SectionId,
  { name: string; chip: string; chipOn: string; title: string; bar: string; soft: string; tag: string }
> = {
  prefixos: {
    name: "blau",
    chip: "border-blue-300 text-blue-700 dark:border-blue-800 dark:text-blue-300",
    chipOn: "border-blue-600 bg-blue-600 text-white",
    title: "text-blue-700 dark:text-blue-300",
    bar: "border-blue-500",
    soft: "bg-blue-50 dark:bg-blue-950/50",
    tag: "bg-blue-600",
  },
  temps: {
    name: "ambre",
    chip: "border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-300",
    chipOn: "border-amber-500 bg-amber-500 text-white",
    title: "text-amber-700 dark:text-amber-300",
    bar: "border-amber-500",
    soft: "bg-amber-50 dark:bg-amber-950/50",
    tag: "bg-amber-500",
  },
  derivades: {
    name: "verd",
    chip: "border-emerald-300 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300",
    chipOn: "border-emerald-600 bg-emerald-600 text-white",
    title: "text-emerald-700 dark:text-emerald-300",
    bar: "border-emerald-500",
    soft: "bg-emerald-50 dark:bg-emerald-950/50",
    tag: "bg-emerald-600",
  },
  superior: {
    name: "violeta",
    chip: "border-violet-300 text-violet-700 dark:border-violet-800 dark:text-violet-300",
    chipOn: "border-violet-600 bg-violet-600 text-white",
    title: "text-violet-700 dark:text-violet-300",
    bar: "border-violet-500",
    soft: "bg-violet-50 dark:bg-violet-950/50",
    tag: "bg-violet-600",
  },
  capacitat: {
    name: "rosa",
    chip: "border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300",
    chipOn: "border-rose-600 bg-rose-600 text-white",
    title: "text-rose-700 dark:text-rose-300",
    bar: "border-rose-500",
    soft: "bg-rose-50 dark:bg-rose-950/50",
    tag: "bg-rose-600",
  },
};

// ───────────────────────── Peces per escriure la teoria ─────────────────────────

/** Fracció apilada, com al llibre. */
function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-current px-1">{n}</span>
      <span className="px-1">{d}</span>
    </span>
  );
}

/** Operació en una línia que es parteix en pantalles estretes. */
function Chain({ children }: { children: ReactNode }) {
  return <div className={`${formulaBox} flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px]`}>{children}</div>;
}

function Step({ n, color, children }: { n: number; color: SectionId; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${COLORS[color].tag}`}
      >
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}

// Prefixos que el llibre té marcats.
const MARKED = new Set(["k", "c", "m", "µ", "n"]);

function PrefixTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-blue-200 text-sm dark:border-blue-900">
      <div className="grid grid-cols-3 bg-blue-600 px-3 py-1.5 font-semibold text-white">
        <span>Prefix</span>
        <span>Símbol</span>
        <span>Factor</span>
      </div>
      {PREFIXES.map((p, i) => {
        const marked = MARKED.has(p.symbol);
        return (
          <div
            key={p.symbol}
            className={`grid grid-cols-3 px-3 py-1 ${
              marked ? "bg-blue-100 font-semibold dark:bg-blue-900/50" : i % 2 ? "bg-blue-50/60 dark:bg-blue-950/30" : ""
            }`}
          >
            <span>{p.name}-</span>
            <span>{p.symbol}</span>
            <span>{powerText(p.exp)}</span>
          </div>
        );
      })}
      <div className="grid grid-cols-3 border-t border-blue-200 px-3 py-1 font-semibold dark:border-blue-900">
        <span>unitat</span>
        <span>—</span>
        <span>1</span>
      </div>
    </div>
  );
}

// ───────────────────────── Teoria de cada apartat ─────────────────────────

const THEORY: Record<SectionId, () => ReactNode> = {
  prefixos: () => (
    <>
      <p>
        Un any llum equival a 9 460 730 472 580 800 metres, però això no és un nombre còmode. Per això s&apos;utilitzen
        els <strong>múltiples i submúltiples</strong>: unitats deu, cent o mil vegades més grans o més petites que
        l&apos;original.
      </p>
      <PrefixTable />
      <p className="text-xs text-zinc-500">
        Els cinc ressaltats (quilo, centi, mil·li, micro i nano) són els que el llibre té marcats. Des del quilo, els
        prefixos van de 1000 en 1000; entre deca, hecto i quilo (i entre deci, centi i mil·li) cada salt és × 10.
      </p>

      <p>
        Per canviar d&apos;unitat fem servir un <strong>factor de conversió</strong>:
      </p>
      <ol className="space-y-2">
        <Step n={1} color="prefixos">
          Al <strong>denominador</strong> hi posem la unitat de partida.
        </Step>
        <Step n={2} color="prefixos">
          Al <strong>numerador</strong> hi posem la unitat a la qual volem arribar.
        </Step>
        <Step n={3} color="prefixos">
          A la unitat més gran hi posem un <strong>1</strong>.
        </Step>
        <Step n={4} color="prefixos">
          Posem la relació entre la unitat inicial i la final (cada salt × 10).
        </Step>
      </ol>

      <Example title="Exemple: converteix 3200 m en km">
        <Chain>
          <span>3200 m ·</span>
          <Frac n="km" d="m" />
          <span>⇒ 3200 m ·</span>
          <Frac n="1 km" d="1000 m" />
          <span>=</span>
          <Frac n="3200 · 1" d="1000" />
          <span>km = 3,2 km</span>
        </Chain>
        <p>Els metres s&apos;anul·len i queden els quilòmetres.</p>
      </Example>
    </>
  ),

  temps: () => (
    <>
      <p>
        El temps no va de 10 en 10, i per això utilitza una conversió especial que pot requerir{" "}
        <strong>més d&apos;un factor de conversió</strong>.
      </p>
      <div className={`${formulaBox} space-y-1 text-[15px]`}>
        <p>1 any = 12 mesos = 365 dies</p>
        <p>1 setmana = 7 dies</p>
        <p>1 dia = 24 hores</p>
        <p>1 hora = 60 minuts</p>
        <p>1 minut = 60 segons</p>
        <p className="font-semibold">1 hora = 60 · 60 = 3600 segons</p>
      </div>
      <p>
        Triem els factors per anar de la unitat de partida a la d&apos;arribada passant per totes les unitats
        intermèdies, de manera que cada unitat s&apos;anul·li amb la de l&apos;altre factor.
      </p>
      <Example title="Exemple: quants minuts són tres setmanes?">
        <Chain>
          <span>3 setmanes ·</span>
          <Frac n="7 dies" d="1 setmana" />
          <span>·</span>
          <Frac n="24 hores" d="1 dia" />
          <span>·</span>
          <Frac n="60 min" d="1 hora" />
          <span>= 30 240 min</span>
        </Chain>
        <p>3 · 7 · 24 · 60 = 30 240.</p>
      </Example>
    </>
  ),

  derivades: () => (
    <>
      <p>
        Gràcies al factor de conversió podem convertir qualsevol unitat per complexa que sigui. En les{" "}
        <strong>magnituds derivades</strong> (velocitat, cabal, preu per quantitat…) hi ha més d&apos;una magnitud:
        aplicarem <strong>tants factors com magnituds calgui convertir</strong>.
      </p>
      <Example title="Exemple: converteix 72 km/h en m/s">
        <p>Hi ha dues magnituds per convertir: km → m i h → s.</p>
        <Chain>
          <span>72</span>
          <Frac n="km" d="h" />
          <span>·</span>
          <Frac n="1000 m" d="1 km" />
          <span>·</span>
          <Frac n="1 h" d="3600 s" />
          <span>=</span>
          <Frac n="72 · 1000 · 1" d="1 · 3600 · 1" />
          <span>m/s = 20 m/s</span>
        </Chain>
        <p>
          El numerador (km) es converteix amb el factor «1000 m / 1 km»; el denominador (h) amb «1 h / 3600 s».
        </p>
      </Example>
      <p className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-950/50">
        <strong>Truc:</strong> de km/h a m/s es divideix per 3,6, i de m/s a km/h es multiplica per 3,6.
      </p>
    </>
  ),

  superior: () => (
    <>
      <p>
        El factor de conversió també s&apos;aplica quan apareixen <strong>magnituds quadrades, cúbiques o
        superiors</strong>. La regla és: el factor s&apos;eleva al mateix exponent que la unitat.
      </p>
      <Example title="Exemple: quants cm² corresponen a una habitació de 5 m²?">
        <Chain>
          <span>5 m² ·</span>
          <span>
            (<Frac n="100 cm" d="1 m" />)²
          </span>
          <span>= 5 m² ·</span>
          <Frac n="100² cm²" d="1² m²" />
          <span>=</span>
          <Frac n="5 · 100²" d="1²" />
          <span>cm² = 50 000 cm²</span>
        </Chain>
      </Example>
      <div className={`${formulaBox} space-y-1 text-[15px]`}>
        <p>
          Unitats al <strong>quadrat</strong>: cada salt de 10 es converteix en <strong>× 100</strong> (10²).
        </p>
        <p>
          Unitats al <strong>cub</strong>: cada salt de 10 es converteix en <strong>× 1000</strong> (10³).
        </p>
        <p className="text-xs text-zinc-500">1 m = 100 cm → 1 m² = 100² = 10 000 cm² → 1 m³ = 100³ = 1 000 000 cm³</p>
      </div>
    </>
  ),

  capacitat: () => (
    <>
      <p>
        La conversió d&apos;unitats de capacitat mereix una menció especial, perquè utilitza distintament dos sistemes:{" "}
        <strong>unitats cúbiques i litres</strong>. Tot i això, fer servir el factor de conversió resol el problema.
      </p>
      <div className="overflow-hidden rounded-lg border border-rose-200 text-center text-sm dark:border-rose-900">
        <div className="grid grid-cols-3 bg-rose-600 px-3 py-1.5 font-semibold text-white">
          <span>Volum</span>
          <span />
          <span>Capacitat</span>
        </div>
        {[
          ["m³", "kL"],
          ["dm³", "L"],
          ["cm³", "mL"],
        ].map(([v, c], i) => (
          <div key={v} className={`grid grid-cols-3 px-3 py-1.5 ${i % 2 ? "bg-rose-50/60 dark:bg-rose-950/30" : ""}`}>
            <span className="font-semibold">1 {v}</span>
            <span>=</span>
            <span className="font-semibold">1 {c}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-zinc-500">
        Per tant, 1 L = 1 dm³ = 1000 cm³ i 1 m³ = 1000 L. A la capacitat (kL, hL, daL, L, dL, cL, mL) els salts són
        × 10, com a la resta de prefixos.
      </p>
      <Example title="Exemple: una piscina de 5 m × 3 m × 2 m. Quants litres calen per omplir-la?">
        <p>Volum: 5 · 3 · 2 = 30 m³. Hi ha dues possibilitats, i totes dues són vàlides:</p>
        <Chain>
          <span className="text-xs text-zinc-500">m³ → dm³ → L</span>
          <span>30 m³ ·</span>
          <Frac n="1000 dm³" d="1 m³" />
          <span>·</span>
          <Frac n="1 L" d="1 dm³" />
          <span>= 30 000 L</span>
        </Chain>
        <Chain>
          <span className="text-xs text-zinc-500">m³ → kL → L</span>
          <span>30 m³ ·</span>
          <Frac n="1 kL" d="1 m³" />
          <span>·</span>
          <Frac n="1000 L" d="1 kL" />
          <span>= 30 000 L</span>
        </Chain>
      </Example>
    </>
  ),
};

// ───────────────────────── Aplicació ─────────────────────────

export default function UnitsApp() {
  const [active, setActive] = useState<SectionId>("prefixos");
  const index = UNIT_SECTIONS.findIndex((s) => s.id === active);
  const section = UNIT_SECTIONS[index];
  const colors = COLORS[active];

  return (
    <div className="space-y-4">
      <nav aria-label="Apartats" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {UNIT_SECTIONS.map((s, i) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(s.id)}
              className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold ${
                on ? COLORS[s.id].chipOn : COLORS[s.id].chip
              } ${i === UNIT_SECTIONS.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              {i + 1}. {s.short}
            </button>
          );
        })}
      </nav>

      <section className={`space-y-4 rounded-xl border-l-4 bg-white p-4 dark:bg-zinc-900 ${colors.bar}`}>
        <h2 className={`text-xl font-bold ${colors.title}`}>
          {index + 1}. {section.title}
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{THEORY[active]()}</div>
      </section>

      <section className="space-y-3">
        <h3 className={`text-lg font-bold ${colors.title}`}>Exercicis: {section.title.toLowerCase()}</h3>
        <ClientOnly>
          <Quiz key={active} section={active} />
        </ClientOnly>
      </section>

      <div className="flex justify-between gap-2 text-sm">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setActive(UNIT_SECTIONS[index - 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ← {index > 0 ? UNIT_SECTIONS[index - 1].short : ""}
        </button>
        <button
          type="button"
          disabled={index === UNIT_SECTIONS.length - 1}
          onClick={() => setActive(UNIT_SECTIONS[index + 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {index < UNIT_SECTIONS.length - 1 ? UNIT_SECTIONS[index + 1].short : ""} →
        </button>
      </div>
    </div>
  );
}

function Quiz({ section }: { section: SectionId }) {
  const { exercise, answers, setAnswer, correction, checked, check, next } = useQuiz({
    moduleId: "unitats",
    generate: (previous?: UnitExercise) => generateUnitExercise(section, previous),
    emptyAnswers: EMPTY_UNIT_ANSWERS,
    correct: correctUnitExercise,
  });

  if (exercise.kind === "prefix") {
    return (
      <QuizCard
        prompt={<p className="text-lg">{exercise.prompt}</p>}
        correction={correction}
        complete={answers.choice !== null}
        onCheck={check}
        onNext={next}
      >
        <ChoiceField
          label="Tria una opció"
          options={exercise.options.map((o) => ({ value: o.id, label: o.label }))}
          value={answers.choice}
          onChange={(v) => setAnswer("choice", v)}
          disabled={checked}
        />
      </QuizCard>
    );
  }

  const prompt =
    exercise.kind === "pool" ? (
      <p className="text-lg">
        Tenim una piscina de <strong>{exercise.a} m × {exercise.b} m × {exercise.c} m</strong>. Quants litres calen per
        omplir-la?
      </p>
    ) : (
      <>
        <p className="text-sm text-zinc-500">Converteix la unitat:</p>
        <p className="mt-1 text-2xl font-semibold">
          {quantityText(exercise.value, exercise.from)} <span className="text-zinc-400">→</span>{" "}
          {targetUnitText(exercise.to)}
        </p>
      </>
    );

  return (
    <QuizCard
      prompt={prompt}
      correction={correction}
      complete={answers.value.trim() !== ""}
      onCheck={check}
      onNext={next}
    >
      <label className="block">
        <span className="text-sm font-medium">Resultat</span>
        <span className="mt-1 flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={answers.value}
            onChange={(e) => setAnswer("value", e.target.value)}
            disabled={checked}
            className="block min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-lg tabular-nums dark:border-zinc-700 dark:bg-zinc-950 disabled:opacity-70"
          />
          <span className="shrink-0 text-lg font-medium">{answerUnit(exercise)}</span>
        </span>
        <span className="mt-1 block text-xs text-zinc-500">
          Escriu el nombre amb coma decimal i sense punts de milers (pots deixar espais: 30 240).
        </span>
      </label>
    </QuizCard>
  );
}
