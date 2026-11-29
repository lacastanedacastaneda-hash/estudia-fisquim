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

// Material de laboratori: dades i generador d'exercicis.

export type LabItem = {
  id: string;
  name: string;
  /** El nom amb article, per a les frases: «la proveta», «l'embut». */
  the: string;
  /** Per a què serveix (completa la frase «Serveix per...»). */
  use: string;
  /** Pregunta tipus «quin material utilitzes per...?»: la tasca concreta. */
  task: string;
};

export const LAB_ITEMS: LabItem[] = [
  {
    id: "proveta",
    name: "Proveta",
    the: "la proveta",
    use: "mesurar el volum d'un líquid",
    task: "mesurar el volum d'un líquid (per exemple, 50 mL d'aigua)",
  },
  {
    id: "got",
    name: "Got de precipitats",
    the: "el got de precipitats",
    use: "dissoldre, barrejar i escalfar líquids; només dona el volum de manera aproximada",
    task: "dissoldre sal en aigua i escalfar la barreja, sense necessitar un volum exacte",
  },
  {
    id: "erlenmeyer",
    name: "Matràs Erlenmeyer",
    the: "el matràs Erlenmeyer",
    use: "barrejar i fer reaccions agitant el líquid, perquè el coll estret evita que s'escampi",
    task: "agitar una reacció sense que el líquid surti del recipient (coll estret i cònic)",
  },
  {
    id: "embut",
    name: "Embut",
    the: "l'embut",
    use: "passar un líquid d'un recipient a un altre o filtrar amb paper de filtre",
    task: "filtrar una barreja de sòlid i líquid amb paper de filtre",
  },
  {
    id: "pipeta",
    name: "Pipeta",
    the: "la pipeta",
    use: "agafar un volum petit i exacte de líquid per passar-lo a un altre recipient",
    task: "agafar 10 mL exactes d'un líquid per passar-los a un altre recipient",
  },
  {
    id: "bureta",
    name: "Bureta",
    the: "la bureta",
    use: "deixar caure un líquid gota a gota i mesurar-ne el volum gastat (valoracions)",
    task: "afegir un reactiu gota a gota i llegir el volum gastat en una valoració",
  },
  {
    id: "tub",
    name: "Tub d'assaig",
    the: "el tub d'assaig",
    use: "fer reaccions amb quantitats molt petites de substàncies",
    task: "fer una reacció amb molt poca quantitat de substància",
  },
  {
    id: "bunsen",
    name: "Bec Bunsen",
    the: "el bec Bunsen",
    use: "escalfar substàncies amb una flama",
    task: "escalfar una substància amb una flama",
  },
  {
    id: "balanca",
    name: "Balança",
    the: "la balança",
    use: "mesurar la massa d'una substància o d'un objecte",
    task: "mesurar la massa d'una substància",
  },
  {
    id: "vidre",
    name: "Vidre de rellotge",
    the: "el vidre de rellotge",
    use: "pesar petites quantitats de sòlid o deixar evaporar una mica de líquid",
    task: "pesar una petita quantitat de sòlid sobre un vidre còncau",
  },
  {
    id: "morter",
    name: "Morter",
    the: "el morter",
    use: "triturar i polvoritzar sòlids",
    task: "triturar un sòlid fins que quedi en pols",
  },
  {
    id: "aforat",
    name: "Matràs aforat",
    the: "el matràs aforat",
    use: "preparar dissolucions amb un volum exacte (té una marca d'enrasament al coll)",
    task: "preparar exactament 250 mL de dissolució (té una marca d'enrasament al coll)",
  },
];

export const EMPTY_LAB_ANSWERS: ChoiceAnswers = { choice: null };

const KINDS = ["name", "use", "task", "image"] as const;

function summary(item: LabItem): string[] {
  return [`«${item.name}»: serveix per ${item.use}.`];
}

export function generateLabExercise(previous?: ChoiceExercise): ChoiceExercise {
  return generateDifferent(() => {
    const item = pick(LAB_ITEMS);
    const kind = pickKind(KINDS);
    const base = { kind: "choice" as const, correctId: item.id, key: `${kind}:${item.id}`, steps: summary(item) };

    switch (kind) {
      case "name":
        return {
          ...base,
          prompt: "Com es diu aquest material de laboratori?",
          visual: item.id,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
      case "use":
        return {
          ...base,
          prompt: "Per a què serveix aquest material?",
          visual: item.id,
          options: buildOptions(item, LAB_ITEMS, (x) => x.use),
        };
      case "task":
        return {
          ...base,
          prompt: `Quin material utilitzaries per ${item.task}?`,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
      case "image":
        return {
          ...base,
          prompt: `Quin d'aquests dibuixos és ${item.the}?`,
          imageOptions: true,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
    }
  }, previous);
}

export function correctLabExercise(ex: ChoiceExercise, answers: ChoiceAnswers): Correction {
  return correctChoiceExercise(ex, answers);
}
