import {
  buildOptions,
  correctChoiceExercise,
  generateDifferent,
  pickKind,
  type ChoiceAnswers,
  type ChoiceExercise,
} from "./choice";
import type { Correction } from "./exercise";
import { pick } from "./random";

// Pictogrames de seguretat (sistema GHS/CLP): dades i generador d'exercicis.
// Els noms són els del llibre de text (apartat de seguretat al laboratori).

export type Pictogram = {
  id: string;
  name: string;
  /** Què dibuixa el pictograma. */
  drawing: string;
  meaning: string;
  precaution: string;
  /** Productes on el pots trobar. */
  examples: string;
};

export const PICTOGRAMS: Pictogram[] = [
  {
    id: "explosiu",
    name: "Explosiu",
    drawing: "una bomba que explota",
    meaning: "Pot explotar per un cop, un fregament, el foc o la calor.",
    precaution: "Evitar cops, fregaments, flames i fonts de calor.",
    examples: "pirotècnia, nitroglicerina",
  },
  {
    id: "inflamable",
    name: "Inflamable",
    drawing: "una flama",
    meaning: "S'encén amb facilitat amb una flama o una guspira.",
    precaution: "Mantenir lluny de flames, guspires i fonts de calor.",
    examples: "alcohol, acetona, benzina",
  },
  {
    id: "comburent",
    name: "Comburent",
    drawing: "una flama sobre un cercle",
    meaning: "Alimenta el foc: fa que altres materials cremin amb més força.",
    precaution: "Mantenir lluny dels materials inflamables i combustibles.",
    examples: "oxigen, aigua oxigenada concentrada, nitrat de potassi",
  },
  {
    id: "gas",
    name: "Gas de pressió",
    drawing: "una bombona de gas",
    meaning: "Conté gas a pressió: pot explotar si s'escalfa.",
    precaution: "No escalfar el recipient ni deixar-lo caure; protegir-lo del sol.",
    examples: "bombones d'aire comprimit, extintors, aerosols",
  },
  {
    id: "corrosiu",
    name: "Corrosiu",
    drawing: "un líquid que degota sobre una mà i sobre un metall",
    meaning: "Destrueix la pell i els ulls en contacte i ataca els metalls.",
    precaution: "Portar guants i ulleres de protecció; no tocar-lo ni respirar-ne els vapors.",
    examples: "àcid clorhídric, àcid sulfúric, sosa càustica",
  },
  {
    id: "toxic",
    name: "Toxicitat aguda",
    drawing: "una calavera amb dues tíbies creuades",
    meaning: "Pot causar una intoxicació greu o la mort per ingestió, inhalació o contacte.",
    precaution: "Evitar qualsevol contacte, no empassar-lo ni respirar-lo, i treballar amb protecció.",
    examples: "cianur, mercuri, arsènic",
  },
  {
    id: "irritant",
    name: "Toxicitat: irritació",
    drawing: "un signe d'exclamació",
    meaning: "Irrita la pell, els ulls o les vies respiratòries i pot ser nociu o provocar al·lèrgies.",
    precaution: "Evitar el contacte amb la pell i els ulls i no respirar-ne els vapors.",
    examples: "detergents, lleixiu diluït, productes de neteja domèstics",
  },
  {
    id: "cancerigen",
    name: "Cancerigen",
    drawing: "una silueta humana amb una estrella al pit",
    meaning: "Pot provocar càncer, alterar el material genètic o danyar òrgans a llarg termini.",
    precaution: "Evitar l'exposició: treballar amb protecció i bona ventilació.",
    examples: "amiant, formaldehid",
  },
  {
    id: "medi",
    name: "Perjudicial per al medi ambient",
    drawing: "un arbre mort i un peix",
    meaning: "És tòxic per als organismes aquàtics i pot contaminar rius i mars.",
    precaution: "No abocar-lo a l'aigua ni al desguàs; portar-lo a un punt de recollida.",
    examples: "pesticides, herbicides",
  },
];

export const EMPTY_PICTOGRAM_ANSWERS: ChoiceAnswers = { choice: null };

const KINDS = ["name", "meaning", "precaution", "image", "example"] as const;

function summary(p: Pictogram): string[] {
  return [
    `Pictograma «${p.name}»: dibuixa ${p.drawing}.`,
    `Què vol dir: ${p.meaning}`,
    `Precaució: ${p.precaution}`,
  ];
}

export function generatePictogramExercise(previous?: ChoiceExercise): ChoiceExercise {
  return generateDifferent(() => {
    const p = pick(PICTOGRAMS);
    const kind = pickKind(KINDS);
    const base = { kind: "choice" as const, correctId: p.id, key: `${kind}:${p.id}` };

    switch (kind) {
      case "name":
        return {
          ...base,
          prompt: "Com es diu aquest pictograma de seguretat?",
          visual: p.id,
          options: buildOptions(p, PICTOGRAMS, (x) => x.name),
          steps: summary(p),
        };
      case "meaning":
        return {
          ...base,
          prompt: "Què indica aquest pictograma?",
          visual: p.id,
          options: buildOptions(p, PICTOGRAMS, (x) => x.meaning),
          steps: summary(p),
        };
      case "precaution":
        return {
          ...base,
          prompt: "Quina precaució cal prendre amb un producte que porta aquest pictograma?",
          visual: p.id,
          options: buildOptions(p, PICTOGRAMS, (x) => x.precaution),
          steps: summary(p),
        };
      case "image":
        return {
          ...base,
          prompt: `Quin és el pictograma «${p.name}»?`,
          imageOptions: true,
          options: buildOptions(p, PICTOGRAMS, (x) => x.name),
          steps: summary(p),
        };
      case "example":
        return {
          ...base,
          prompt: `Quin pictograma esperes trobar a l'etiqueta de productes com ara ${p.examples}?`,
          options: buildOptions(p, PICTOGRAMS, (x) => x.name),
          steps: [`${p.examples.replace(/^./, (c) => c.toUpperCase())}: pictograma «${p.name}».`, ...summary(p)],
        };
    }
  }, previous);
}

export function correctPictogramExercise(ex: ChoiceExercise, answers: ChoiceAnswers): Correction {
  return correctChoiceExercise(ex, answers);
}
