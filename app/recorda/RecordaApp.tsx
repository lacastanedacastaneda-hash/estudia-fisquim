"use client";

import type { ReactNode } from "react";
import { Example, formulaBox } from "@/components/Explanation";
import { Chain, Frac } from "@/components/Frac";
import { useHashSection } from "@/lib/hash-section";

type SectionId = "metode" | "problema" | "grafic";

const SECTIONS: { id: SectionId; title: string; short: string }[] = [
  { id: "metode", title: "El mètode científic", short: "Mètode" },
  { id: "problema", title: "Com fer un problema", short: "Problema" },
  { id: "grafic", title: "Com fer un gràfic", short: "Gràfic" },
];

// Cada apartat té el seu color. Les classes s'escriuen senceres perquè Tailwind les detecti.
const COLORS: Record<SectionId, { chip: string; chipOn: string; title: string; bar: string; tag: string; soft: string }> = {
  metode: {
    chip: "border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-300",
    chipOn: "border-amber-500 bg-amber-500 text-white",
    title: "text-amber-700 dark:text-amber-300",
    bar: "border-amber-500",
    tag: "bg-amber-500",
    soft: "bg-amber-50 dark:bg-amber-950/50",
  },
  problema: {
    chip: "border-sky-300 text-sky-700 dark:border-sky-800 dark:text-sky-300",
    chipOn: "border-sky-600 bg-sky-600 text-white",
    title: "text-sky-700 dark:text-sky-300",
    bar: "border-sky-500",
    tag: "bg-sky-600",
    soft: "bg-sky-50 dark:bg-sky-950/50",
  },
  grafic: {
    chip: "border-violet-300 text-violet-700 dark:border-violet-800 dark:text-violet-300",
    chipOn: "border-violet-600 bg-violet-600 text-white",
    title: "text-violet-700 dark:text-violet-300",
    bar: "border-violet-500",
    tag: "bg-violet-600",
    soft: "bg-violet-50 dark:bg-violet-950/50",
  },
};

function Steps({ color, items }: { color: SectionId; items: { title: string; text: ReactNode }[] }) {
  return (
    <ol className="space-y-2">
      {items.map((it, i) => (
        <li key={it.title} className="flex gap-3">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${COLORS[color].tag}`}
          >
            {i + 1}
          </span>
          <span>
            <strong>{it.title}</strong>
            {": "}
            {it.text}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Tip({ color, title, children }: { color: SectionId; title: string; children: ReactNode }) {
  return (
    <div className={`space-y-1 rounded-lg px-3 py-2 ${COLORS[color].soft}`}>
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

/** Gràfic d'exemple ben fet, amb les parts numerades. */
function ExampleGraph() {
  const x = (t: number) => 50 + 25 * t;
  const y = (d: number) => 170 - 3.3 * d;
  const points = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => [t, 5 * t]);
  const badge = (n: number, cx: number, cy: number) => (
    <g>
      <circle cx={cx} cy={cy} r={8} fill="#7c3aed" />
      <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize={10} fontWeight={700} fill="white">
        {n}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 330 235" role="img" aria-label="Exemple de gràfic ben fet" className="w-full max-w-md text-zinc-800 dark:text-zinc-200">
      <text x={175} y={16} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor">
        Distància recorreguda en funció del temps
      </text>
      {badge(1, 14, 12)}
      {/* quadrícula */}
      {[1, 2, 3, 4].map((i) => (
        <line key={`gy${i}`} x1={50} x2={265} y1={y(10 * i)} y2={y(10 * i)} stroke="currentColor" strokeOpacity={0.12} />
      ))}
      {[1, 2, 3, 4].map((i) => (
        <line key={`gx${i}`} x1={x(2 * i)} x2={x(2 * i)} y1={y(40)} y2={170} stroke="currentColor" strokeOpacity={0.12} />
      ))}
      {/* eixos */}
      <line x1={50} y1={y(42)} x2={50} y2={170} stroke="currentColor" strokeWidth={1.5} />
      <line x1={50} y1={170} x2={270} y2={170} stroke="currentColor" strokeWidth={1.5} />
      {[0, 10, 20, 30, 40].map((d) => (
        <g key={`ty${d}`}>
          <line x1={46} x2={50} y1={y(d)} y2={y(d)} stroke="currentColor" />
          <text x={42} y={y(d) + 3} textAnchor="end" fontSize={9} fill="currentColor">
            {d}
          </text>
        </g>
      ))}
      {[0, 2, 4, 6, 8].map((t) => (
        <g key={`tx${t}`}>
          <line x1={x(t)} x2={x(t)} y1={170} y2={174} stroke="currentColor" />
          <text x={x(t)} y={185} textAnchor="middle" fontSize={9} fill="currentColor">
            {t}
          </text>
        </g>
      ))}
      <text x={160} y={203} textAnchor="middle" fontSize={10} fill="currentColor">
        Temps (s)
      </text>
      <text transform="rotate(-90)" x={-100} y={14} textAnchor="middle" fontSize={10} fill="currentColor">
        Distància (m)
      </text>
      {/* recta de tendència i punts */}
      <line x1={x(0)} y1={y(0)} x2={x(8)} y2={y(40)} stroke="#7c3aed" strokeWidth={1.5} />
      {points.map(([t, d]) => (
        <circle key={t} cx={x(t)} cy={y(d)} r={3} fill="#7c3aed" />
      ))}
      {badge(2, 22, 112)}
      {badge(3, 160, 220)}
      {badge(4, 190, 104)}
      {badge(5, 225, 30)}
    </svg>
  );
}

const THEORY: Record<SectionId, () => ReactNode> = {
  metode: () => (
    <>
      <p>
        El <strong>mètode científic</strong> és la manera ordenada que tenen els científics de respondre preguntes sobre el
        món: no s&apos;inventen la resposta, la <strong>comproven</strong> amb experiments. Funciona igual per saber si
        una planta creix més amb llum o per descobrir un medicament.
      </p>
      <Steps
        color="metode"
        items={[
          { title: "Observació", text: "mires amb atenció un fenomen i t'adones d'alguna cosa curiosa." },
          { title: "Pregunta o problema", text: "et preguntes per què passa. Ha de ser una pregunta que es pugui mesurar." },
          {
            title: "Hipòtesi",
            text: "una resposta provisional que es pot comprovar. Es redacta com «si… llavors…».",
          },
          {
            title: "Experimentació",
            text: "dissenyes una prova per comprovar la hipòtesi, canviant només una cosa cada vegada.",
          },
          {
            title: "Recollida i anàlisi de dades",
            text: "mesures, ho apuntes en una taula i ho representes en un gràfic.",
          },
          {
            title: "Conclusions",
            text: "mires si les dades confirmen o refuten la hipòtesi, i ho expliques.",
          },
          {
            title: "Comunicació",
            text: "expliques els resultats perquè altres els puguin revisar i repetir.",
          },
        ]}
      />

      <Tip color="metode" title="Les tres classes de variables">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Variable independent</strong>: la que <em>canvies</em> tu a propòsit (la llum que dones a la planta).
          </li>
          <li>
            <strong>Variable dependent</strong>: la que <em>mesures</em> i que pot canviar com a resposta (el
            creixement de la planta).
          </li>
          <li>
            <strong>Variables controlades</strong>: les que has de <em>mantenir iguals</em> perquè la prova sigui justa
            (quantitat d&apos;aigua, tipus de terra, temperatura…).
          </li>
        </ul>
      </Tip>

      <Example title="Exemple complet">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Observació:</strong> les plantes de prop de la finestra semblen més grans.
          </li>
          <li>
            <strong>Pregunta:</strong> la llum influeix en el creixement de les plantes?
          </li>
          <li>
            <strong>Hipòtesi:</strong> si una planta rep més hores de llum, llavors creixerà més.
          </li>
          <li>
            <strong>Experiment:</strong> tres plantes iguals amb 2 h, 6 h i 10 h de llum al dia. Tot el que no és la
            llum (aigua, terra, temperatura) es manté igual. Es mesura l&apos;alçada cada setmana.
          </li>
          <li>
            <strong>Conclusió:</strong> si les plantes amb més llum han crescut més, la hipòtesi es confirma (en aquest
            experiment). Si no, es refuta i es planteja una altra hipòtesi.
          </li>
        </ul>
      </Example>

      <Tip color="metode" title="Consells per al control">
        <ul className="list-disc space-y-1 pl-5">
          <li>Una prova només és justa si canvies <strong>una sola variable</strong> cada vegada.</li>
          <li>Repetir les mesures i fer la mitjana redueix els errors.</li>
          <li>Una hipòtesi pot sortir <strong>falsa</strong>: això també és un resultat científic vàlid.</li>
          <li>Una hipòtesi que s&apos;ha comprovat moltes vegades pot acabar sent una <strong>llei</strong> o formar part d&apos;una <strong>teoria</strong>.</li>
        </ul>
      </Tip>
    </>
  ),

  problema: () => (
    <>
      <p>
        A l&apos;examen, un problema no es corregeix només pel resultat: també es valora <strong>com ho has plantejat</strong>.
        Si segueixes sempre el mateix ordre, evites errors i els punts del procediment són teus encara que t&apos;equivoquis en un càlcul.
      </p>
      <Steps
        color="problema"
        items={[
          { title: "Llegeix i entén", text: "llegeix l'enunciat dues vegades i subratlla què et donen i què et demanen." },
          {
            title: "Dades",
            text: "escriu cada dada amb el seu símbol i la seva unitat. La incògnita es marca amb un «?».",
          },
          {
            title: "Unitats coherents",
            text: "si cal, converteix abans (mL → L, g → kg, h → s…) perquè totes encaixin amb la fórmula.",
          },
          { title: "Fórmula", text: "escriu la fórmula que relaciona les dades amb la incògnita i, si cal, aïlla la incògnita." },
          {
            title: "Resolució",
            text: "substitueix els números amb les seves unitats i calcula. Les unitats també es simplifiquen.",
          },
          {
            title: "Resposta",
            text: "escriu una frase completa amb el resultat, la unitat i, si cal, arrodonit com et demanen.",
          },
          { title: "Revisa", text: "té sentit? (una persona no pesa 7 kg ni un cotxe va a 3 km/h). Estan bé les unitats?" },
        ]}
      />

      <p>Així és com es presenta a classe: una taula amb les quatre parts.</p>
      <Example title="Un bloc de metall té una massa de 200 g i un volum de 80 cm³. Quina és la seva densitat?">
        <div className="divide-y divide-sky-200 overflow-hidden rounded-lg border border-sky-200 text-[15px] dark:divide-sky-900 dark:border-sky-900">
          <div className="grid grid-cols-[6rem_1fr] gap-2 px-3 py-2">
            <strong className="text-sky-700 dark:text-sky-300">Dades</strong>
            <span>
              m = 200 g<br />V = 80 cm³<br />d = ?
            </span>
          </div>
          <div className="grid grid-cols-[6rem_1fr] items-center gap-2 px-3 py-2">
            <strong className="text-sky-700 dark:text-sky-300">Fórmula</strong>
            <Chain>
              <span>d =</span>
              <Frac n="m" d="V" />
            </Chain>
          </div>
          <div className="grid grid-cols-[6rem_1fr] items-center gap-2 px-3 py-2">
            <strong className="text-sky-700 dark:text-sky-300">Resolució</strong>
            <Chain>
              <span>d =</span>
              <Frac n="200 g" d="80 cm³" />
              <span>= 2,5 g/cm³</span>
            </Chain>
          </div>
          <div className="grid grid-cols-[6rem_1fr] gap-2 bg-sky-50 px-3 py-2 dark:bg-sky-950/50">
            <strong className="text-sky-700 dark:text-sky-300">Resposta</strong>
            <span>La densitat del bloc és de 2,5 g/cm³.</span>
          </div>
        </div>
      </Example>

      <Tip color="problema" title="Errors que fan perdre punts">
        <ul className="list-disc space-y-1 pl-5">
          <li>Posar només el número, sense unitat.</li>
          <li>Barrejar unitats (mL amb L, g amb kg) dins la mateixa fórmula.</li>
          <li>Donar el resultat sense la frase de resposta.</li>
          <li>Saltar-se les dades i la fórmula: encara que el resultat sigui bo, perds la part del procediment.</li>
          <li>No revisar si la resposta té sentit.</li>
        </ul>
      </Tip>
      <p className={`${formulaBox} text-[15px]`}>
        Truc: si tens dubtes amb les unitats, fes una <strong>mini-comprovació</strong>: g / cm³ només pot ser una
        densitat; g / L, una concentració; km / h, una velocitat.
      </p>
    </>
  ),

  grafic: () => (
    <>
      <p>
        Un gràfic serveix perquè, d&apos;un cop d&apos;ull, es vegi com <strong>una magnitud depèn d&apos;una altra</strong>.
        Perquè es pugui entendre sense que ningú t&apos;ho expliqui, ha de tenir totes aquestes parts:
      </p>

      <div className="flex justify-center">
        <ExampleGraph />
      </div>

      <ol className="space-y-2">
        {[
          ["Títol", "diu què representa el gràfic. Una bona fórmula: «Y en funció de X» (distància en funció del temps)."],
          [
            "Eixos amb magnitud i unitat",
            "cada eix porta el nom de la magnitud i la seva unitat entre parèntesis: Temps (s), Distància (m).",
          ],
          [
            "Escala regular",
            "els números de cada eix van a intervals iguals (0, 2, 4, 6…) i l'escala es tria perquè el gràfic ocupi bé el paper.",
          ],
          ["Punts ben marcats", "cada mesura és un punt clar, no una ratlla. Els valors no es posen escrits al costat de cada punt."],
          [
            "Línia de tendència",
            "en dades experimentals no s'uneixen els punts un per un: es dibuixa una línia (recta o corba) que passi el més a prop possible de tots.",
          ],
        ].map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white">
              {i + 1}
            </span>
            <span>
              <strong>{title}</strong>: {text}
            </span>
          </li>
        ))}
      </ol>

      <Tip color="grafic" title="On va cada variable?">
        <p>
          A l&apos;eix horitzontal (<strong>X</strong>) va la variable <strong>independent</strong> (la que canvies, com el
          temps). A l&apos;eix vertical (<strong>Y</strong>) va la <strong>dependent</strong> (la que mesures, com la
          distància).
        </p>
      </Tip>

      <p className="font-semibold">Tipus de gràfics i quan s&apos;usa cadascun:</p>
      <div className="overflow-hidden rounded-lg border border-violet-200 text-sm dark:border-violet-900">
        <div className="grid grid-cols-[6.5rem_1fr] bg-violet-600 px-3 py-1.5 font-semibold text-white">
          <span>Gràfic</span>
          <span>Quan l&apos;has d&apos;usar</span>
        </div>
        {[
          ["De línies o de punts", "relació entre dues magnituds numèriques, sobretot com canvia una cosa al llarg del temps (temperatura, distància…)."],
          ["De barres", "comparar quantitats de categories diferents (quants alumnes trien cada fruita, la massa de cada material…)."],
          ["De sectors (circular)", "mostrar les parts d'un total, normalment en percentatge (composició de l'aire, d'una dissolució…)."],
          ["Histograma", "mostrar quantes vegades surt cada interval de valors d'una mesura contínua (alçades, notes…)."],
        ].map(([name, text], i) => (
          <div
            key={name}
            className={`grid grid-cols-[6.5rem_1fr] gap-2 px-3 py-1.5 ${i % 2 ? "bg-violet-50/60 dark:bg-violet-950/30" : ""}`}
          >
            <strong>{name}</strong>
            <span>{text}</span>
          </div>
        ))}
      </div>

      <Tip color="grafic" title="Llista de comprovació abans de lliurar">
        <ul className="list-disc space-y-1 pl-5">
          <li>Té títol?</li>
          <li>Els dos eixos tenen nom i unitat?</li>
          <li>L&apos;escala és regular i he començat pel valor adequat (normalment 0)?</li>
          <li>La variable independent és a X i la dependent a Y?</li>
          <li>He triat el tipus de gràfic que toca?</li>
          <li>Si hi ha més d&apos;una sèrie de dades, hi ha llegenda?</li>
          <li>He dibuixat amb regle i llapis, i s&apos;entén bé?</li>
        </ul>
      </Tip>
    </>
  ),
};

export default function RecordaApp() {
  const [active, setActive] = useHashSection(SECTIONS.map((s) => s.id), "metode");
  const index = SECTIONS.findIndex((s) => s.id === active);
  const section = SECTIONS[index];
  const colors = COLORS[active];

  return (
    <div className="space-y-4">
      <nav aria-label="Apartats" className="grid grid-cols-3 gap-2">
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === active}
            onClick={() => setActive(s.id)}
            className={`rounded-lg border px-2 py-2 text-left text-sm font-semibold ${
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

      <div className="flex justify-between gap-2 text-sm">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setActive(SECTIONS[index - 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ← {index > 0 ? SECTIONS[index - 1].short : ""}
        </button>
        <button
          type="button"
          disabled={index === SECTIONS.length - 1}
          onClick={() => setActive(SECTIONS[index + 1].id)}
          className="rounded-lg px-3 py-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {index < SECTIONS.length - 1 ? SECTIONS[index + 1].short : ""} →
        </button>
      </div>
    </div>
  );
}
