"use client";

import { useState, type ReactNode } from "react";
import { useHashSection } from "@/lib/hash-section";
import ClientOnly from "@/components/ClientOnly";
import { Example, formulaBox } from "@/components/Explanation";
import { Chain, Frac } from "@/components/Frac";
import QuizCard from "@/components/quiz/QuizCard";
import { ChoiceField } from "@/components/quiz/fields";
import { useQuiz } from "@/components/quiz/useQuiz";
import {
  EMPTY_SOLUTION_ANSWERS,
  SOLUTION_SECTIONS,
  correctSolutionExercise,
  generateSolutionExercise,
  type SolutionExercise,
  type SolutionSectionId,
} from "@/lib/solutions";

// Cada apartat té el seu color. Les classes s'escriuen senceres perquè Tailwind les detecti.
const COLORS: Record<
  SolutionSectionId,
  { chip: string; chipOn: string; title: string; bar: string; tag: string; soft: string }
> = {
  dissolucions: {
    chip: "border-cyan-300 text-cyan-700 dark:border-cyan-800 dark:text-cyan-300",
    chipOn: "border-cyan-600 bg-cyan-600 text-white",
    title: "text-cyan-700 dark:text-cyan-300",
    bar: "border-cyan-500",
    tag: "bg-cyan-600",
    soft: "bg-cyan-50 dark:bg-cyan-950/50",
  },
  concentracio: {
    chip: "border-green-300 text-green-700 dark:border-green-800 dark:text-green-300",
    chipOn: "border-green-600 bg-green-600 text-white",
    title: "text-green-700 dark:text-green-300",
    bar: "border-green-500",
    tag: "bg-green-600",
    soft: "bg-green-50 dark:bg-green-950/50",
  },
};

function Tip({ color, title, children }: { color: SolutionSectionId; title: string; children: ReactNode }) {
  return (
    <div className={`space-y-1 rounded-lg px-3 py-2 ${COLORS[color].soft}`}>
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

function Step({ n, color, children }: { n: number; color: SolutionSectionId; children: ReactNode }) {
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

/** Barra de solubilitat de 40 g/L: mou el solut i mira com canvia la dissolució. */
function SolubilityDemo() {
  const S = 40;
  const [grams, setGrams] = useState(10);
  const filled = Math.min(grams, S);
  let name: string;
  let text: string;
  if (grams >= S) {
    name = "Saturada";
    text =
      grams === S
        ? "Has arribat al màxim: no en cap ni un gram més."
        : `Només es dissolen ${S} g/L. Els altres ${grams - S} g es queden al fons, sense dissoldre's.`;
  } else if (grams >= 30) {
    name = "Concentrada";
    text = "Hi ha molt solut: ja gairebé no en cabria més.";
  } else if (grams >= 14) {
    name = "Entre diluïda i concentrada";
    text = "La frontera no és exacta: el que importa és si n'hi ha molt menys del màxim, gairebé el màxim, o el màxim.";
  } else {
    name = "Diluïda";
    text = "Hi ha molt poc solut comparat amb el màxim que podria dissoldre's.";
  }
  return (
    <div className="space-y-2 rounded-lg border border-cyan-200 p-3 dark:border-cyan-900">
      <p className="font-semibold">Prova-ho: una sal amb solubilitat de {S} g/L</p>
      <label className="block">
        <span className="text-xs text-zinc-500">Solut afegit per litre d&apos;aigua</span>
        <input
          type="range"
          min={0}
          max={60}
          step={1}
          value={grams}
          onChange={(e) => setGrams(Number(e.target.value))}
          className="mt-1 w-full accent-cyan-600"
        />
      </label>
      <div className="relative h-6 overflow-hidden rounded-md bg-cyan-100 dark:bg-cyan-950">
        <div className="h-full bg-cyan-500 transition-[width]" style={{ width: `${(filled / S) * 100}%` }} />
        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">
          {filled} de {S} g/L dissolts
        </span>
      </div>
      <p>
        <strong>{grams} g/L → {name}.</strong> {text}
      </p>
    </div>
  );
}

// ───────────────────────── Teoria de cada apartat ─────────────────────────

const THEORY: Record<SolutionSectionId, () => ReactNode> = {
  dissolucions: () => (
    <>
      <p>
        Fins ara has vist que la matèria es pot classificar en <strong>mescles</strong> (diverses substàncies juntes) i{" "}
        <strong>substàncies pures</strong> (una sola). Les mescles <strong>homogènies</strong> són aquelles on no pots
        veure les parts, com l&apos;aigua amb sal o el cafè amb sucre. Aquestes mescles reben el nom de{" "}
        <strong>dissolucions</strong>.
      </p>
      <p>
        <strong>Dissoldre</strong> és quan una substància es difon dins d&apos;una altra fins que deixes de veure-la.
        Pensa en una cullerada de sucre dins d&apos;un got d&apos;aigua: remenes i el sucre «desapareix», però encara hi
        és (si tastes l&apos;aigua, és dolça).
      </p>

      <Tip color="dissolucions" title="Dues parts de tota dissolució">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Dissolvent</strong>: el component que hi ha en <strong>més quantitat</strong>. Si dels dos
            components hi ha una quantitat semblant, és el que està en el mateix estat (sòlid, líquid o gas) que
            la dissolució final.
          </li>
          <li>
            <strong>Solut</strong>: el component (o els components) que hi ha en <strong>menys quantitat</strong>.
          </li>
        </ul>
        <p>
          Exemple: a l&apos;aigua salada, la sal és el solut i l&apos;aigua és el dissolvent. Tot junt és la{" "}
          <strong>dissolució</strong>.
        </p>
      </Tip>

      <Chain>
        <span>solut</span>
        <span>+</span>
        <span>dissolvent</span>
        <span>=</span>
        <strong>dissolució</strong>
      </Chain>

      <p>
        Però cal tenir present que, en general, <strong>no es pot dissoldre tota la quantitat de solut que es vulgui</strong>.
        Si poses massa sucre al got, el que sobra es queda al fons per molt que remenis. Això permet definir la{" "}
        <strong>solubilitat</strong>:
      </p>
      <p className="rounded-xl border-2 border-cyan-300 bg-cyan-50 px-3 py-2 dark:border-cyan-800 dark:bg-cyan-950/50">
        La <strong>solubilitat</strong> és la quantitat <strong>màxima</strong> de solut que es pot dissoldre en un volum
        determinat de dissolució a una temperatura donada.
      </p>
      <p className="text-xs text-zinc-500">
        Fixa&apos;t que depèn de la temperatura: per exemple, a l&apos;aigua calenta hi cap més sucre que a la freda.
      </p>

      <p>
        Segons la quantitat de solut comparada amb la solubilitat, les dissolucions es classifiquen d&apos;una manera{" "}
        <strong>qualitativa</strong> (sense números exactes):
      </p>
      <div className="overflow-hidden rounded-lg text-xs font-semibold text-white">
        <div className="flex h-8">
          <div className="flex w-[40%] items-center justify-center bg-cyan-400">Diluïda</div>
          <div className="flex w-[40%] items-center justify-center bg-cyan-600">Concentrada</div>
          <div className="flex w-[20%] items-center justify-center bg-cyan-900 text-[10px]">Saturada</div>
        </div>
      </div>
      <div className="-mt-2 flex justify-between text-xs text-zinc-500">
        <span>0 solut</span>
        <span>solubilitat (màxim)</span>
      </div>
      <ul className="space-y-1">
        <li>
          <strong className="text-cyan-700 dark:text-cyan-300">Diluïda</strong>: la quantitat de solut és{" "}
          <strong>petita</strong> comparada amb la solubilitat. (Aigua amb una pizca de sal.)
        </li>
        <li>
          <strong className="text-cyan-700 dark:text-cyan-300">Concentrada</strong>: la quantitat de solut és{" "}
          <strong>propera</strong> a la solubilitat. (Aigua molt salada.)
        </li>
        <li>
          <strong className="text-cyan-700 dark:text-cyan-300">Saturada</strong>: la quantitat de solut afegida és la{" "}
          <strong>màxima possible</strong> per a aquell volum i aquella temperatura. Si continues afegint solut, es{" "}
          <strong>quedarà al fons</strong> del recipient i no es dissoldrà.
        </li>
      </ul>

      <SolubilityDemo />

      <Example title="Exemple (activitat 14 del llibre)">
        <p>La solubilitat d&apos;una sal és de 40 g/L. Classifica la dissolució d&apos;1 g/L, la de 15 g/L i la de 40 g/L:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>1 g/L és molt menys que 40: <strong>diluïda</strong>.</li>
          <li>15 g/L encara és bastant menys que 40: <strong>diluïda</strong>.</li>
          <li>40 g/L és el màxim: <strong>saturada</strong>.</li>
        </ul>
      </Example>
    </>
  ),

  concentracio: () => (
    <>
      <p>
        Dir que una dissolució és «diluïda» o «concentrada» és útil, però no n&apos;hi ha prou: <em>quant</em> de
        concentrada? Per saber-ho amb exactitud cal fer números. Per això es defineix la <strong>concentració</strong>.
      </p>
      <p className="rounded-xl border-2 border-green-300 bg-green-50 px-3 py-2 dark:border-green-800 dark:bg-green-950/50">
        La <strong>concentració</strong> expressa de manera numèrica la relació en què es troba el solut respecte al
        dissolvent o la dissolució.
      </p>
      <Tip color="concentracio" title="Atenció: es divideix per la dissolució sencera">
        <p>
          Normalment es compara la quantitat de <strong>solut</strong> amb la quantitat <strong>total de dissolució</strong>{" "}
          (solut + dissolvent), no només amb el dissolvent. Si et donen la massa del dissolvent, primer l&apos;has de
          sumar a la del solut.
        </p>
      </Tip>

      <h3 className="pt-1 text-base font-bold text-green-700 dark:text-green-300">1. Percentatge en massa (%m)</h3>
      <p>Respon a: «de cada 100 g de dissolució, quants grams són de solut?».</p>
      <Chain>
        <span>%m =</span>
        <Frac n="m(solut)" d="m(dissolució)" />
        <span>· 100</span>
      </Chain>
      <Example title="Un comprimit de 2 g conté 0,5 g d'ibuprofèn. Quin és el %m d'ibuprofèn?">
        <p>Dades: m(solut) = 0,5 g · m(dissolució) = 2 g · %m = ?</p>
        <Chain>
          <span>%m =</span>
          <Frac n="0,5 g" d="2 g" />
          <span>· 100 = 25 %</span>
        </Chain>
        <p>El percentatge en massa és del 25 % en ibuprofèn: una quarta part del comprimit és medicament.</p>
      </Example>

      <h3 className="pt-1 text-base font-bold text-green-700 dark:text-green-300">2. Percentatge en volum (%V)</h3>
      <p>Igual, però amb volums: «de cada 100 mL de dissolució, quants mL són de solut?». És el que veus a les begudes.</p>
      <Chain>
        <span>%V =</span>
        <Frac n="V(solut)" d="V(dissolució)" />
        <span>· 100</span>
      </Chain>
      <Example title="Una beguda indica 15 % en volum de suc. Quin volum de suc hi ha en un got de 200 mL?">
        <p>Dades: V(solut) = ? · V(dissolució) = 200 mL · %V = 15 %</p>
        <Chain>
          <span>15 =</span>
          <Frac n="V(solut)" d="200 mL" />
          <span>· 100</span>
          <span>⇒</span>
          <span>V(solut) =</span>
          <Frac n="15 · 200 mL" d="100" />
          <span>= 30 mL</span>
        </Chain>
        <p>En 200 mL de beguda hi ha 30 mL de suc.</p>
      </Example>
      <p className="text-xs text-zinc-500">
        Els percentatges <strong>no tenen unitats</strong>: dividim magnituds semblants (g entre g, o mL entre mL) i
        se simplifiquen. Si multipliquem el resultat per cent, s&apos;expressa en tant per cent (%).
      </p>

      <h3 className="pt-1 text-base font-bold text-green-700 dark:text-green-300">3. Concentració en g/L</h3>
      <p>
        Aquí no multipliquem per 100 i sí que hi ha unitats: <strong>massa de solut entre volum de dissolució</strong>{" "}
        (grams per cada litre, g/L). Respon a: «quants grams de solut hi ha en cada litre de dissolució?».
      </p>
      <Chain>
        <span>c =</span>
        <Frac n="m(solut)" d="V(dissolució)" />
      </Chain>
      <Example title="L'aigua de mar té 30 g/L. Quin volum cal agafar per obtenir 21 g de sal?">
        <p>Dades: m(solut) = 21 g · V(dissolució) = ? · c = 30 g/L</p>
        <Chain>
          <span>30</span>
          <Frac n="g" d="L" />
          <span>=</span>
          <Frac n="21 g" d="V(dissolució)" />
          <span>⇒</span>
          <span>V(dissolució) =</span>
          <Frac n="21 g" d="30 g/L" />
          <span>= 0,7 L = 700 mL</span>
        </Chain>
        <p>Cal agafar 700 mL d&apos;aigua de mar.</p>
      </Example>

      <h3 className="pt-1 text-base font-bold text-green-700 dark:text-green-300">Aïllar la incògnita</h3>
      <p>Cada fórmula té tres peces; si en saps dues, pots trobar la tercera:</p>
      <div className={`${formulaBox} space-y-2 text-[15px]`}>
        <p>
          <strong>%m</strong> = m(solut) / m(dissolució) · 100 → m(solut) = %m · m(dissolució) / 100 → m(dissolució) =
          m(solut) · 100 / %m
        </p>
        <p>
          <strong>%V</strong> = V(solut) / V(dissolució) · 100 → V(solut) = %V · V(dissolució) / 100 → V(dissolució) =
          V(solut) · 100 / %V
        </p>
        <p>
          <strong>c</strong> = m(solut) / V(dissolució) → m(solut) = c · V(dissolució) → V(dissolució) = m(solut) / c
        </p>
      </div>

      <p className="font-semibold">Mètode per resoldre qualsevol problema:</p>
      <ol className="space-y-2">
        <Step n={1} color="concentracio">
          <strong>Dades</strong>: escriu què et donen i què et demanen (la incògnita, amb un «?»).
        </Step>
        <Step n={2} color="concentracio">
          <strong>Fórmula</strong>: tria la que toca (%m, %V o g/L) i aïlla la incògnita si cal.
        </Step>
        <Step n={3} color="concentracio">
          <strong>Resolució</strong>: substitueix els números <em>amb les seves unitats</em> i calcula.
        </Step>
        <Step n={4} color="concentracio">
          <strong>Resposta</strong>: escriu una frase completa amb el resultat i la unitat.
        </Step>
      </ol>

      <Tip color="concentracio" title="Errors típics">
        <ul className="list-disc space-y-1 pl-5">
          <li>Dividir pel dissolvent en lloc de la dissolució sencera.</li>
          <li>
            Barrejar mL i L a la fórmula de g/L: passa els mL a L abans (200 mL = 0,2 L; divideix entre 1000).
          </li>
          <li>Oblidar-te del · 100 als percentatges, o posar-lo a g/L, on no cal.</li>
        </ul>
      </Tip>
    </>
  ),
};

// ───────────────────────── Aplicació ─────────────────────────

export default function SolutionsApp() {
  const [active, setActive] = useHashSection(SOLUTION_SECTIONS.map((s) => s.id), "dissolucions");
  const index = SOLUTION_SECTIONS.findIndex((s) => s.id === active);
  const section = SOLUTION_SECTIONS[index];
  const colors = COLORS[active];

  return (
    <div className="space-y-4">
      <nav aria-label="Apartats" className="grid grid-cols-2 gap-2">
        {SOLUTION_SECTIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === active}
            onClick={() => setActive(s.id)}
            className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold ${
              s.id === active ? COLORS[s.id].chipOn : COLORS[s.id].chip
            }`}
          >
            {i + 1}. {s.short}
          </button>
        ))}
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
          onClick={() => setActive(SOLUTION_SECTIONS[index - 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ← {index > 0 ? SOLUTION_SECTIONS[index - 1].short : ""}
        </button>
        <button
          type="button"
          disabled={index === SOLUTION_SECTIONS.length - 1}
          onClick={() => setActive(SOLUTION_SECTIONS[index + 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {index < SOLUTION_SECTIONS.length - 1 ? SOLUTION_SECTIONS[index + 1].short : ""} →
        </button>
      </div>
    </div>
  );
}

function Quiz({ section }: { section: SolutionSectionId }) {
  const { exercise, answers, setAnswer, correction, checked, check, next } = useQuiz({
    moduleId: "dissolucions",
    generate: (previous?: SolutionExercise) => generateSolutionExercise(section, previous),
    emptyAnswers: EMPTY_SOLUTION_ANSWERS,
    correct: correctSolutionExercise,
  });

  if (exercise.kind === "choice") {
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

  return (
    <QuizCard
      prompt={<p className="text-lg">{exercise.prompt}</p>}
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
          <span className="shrink-0 text-lg font-medium">{exercise.unit}</span>
        </span>
        <span className="mt-1 block text-xs text-zinc-500">Escriu només el nombre, amb coma decimal si cal.</span>
      </label>
    </QuizCard>
  );
}
