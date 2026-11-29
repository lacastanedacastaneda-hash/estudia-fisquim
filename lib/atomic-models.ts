import {
  EMPTY_CHOICE_ANSWERS,
  buildOptions,
  correctChoiceExercise,
  generateDifferent,
  pickKind,
  shuffle,
  type ChoiceAnswers,
  type ChoiceExercise,
  type ChoiceOption,
} from "./choice";
import { field, makeCorrection, type Correction } from "./exercise";
import { pick, randInt } from "./random";

// Models atòmics: dades i generador d'exercicis (tria una opció i ordena).

export type AtomicModel = {
  id: string;
  /** Nom curt del model: «Dalton». */
  name: string;
  /** Nom complet del científic. */
  scientist: string;
  year: number;
  /** Imatge popular del model, si en té. */
  nickname?: string;
  /** Una frase que el descriu. */
  description: string;
  features: string[];
  /** Què no podia explicar. */
  limitation: string;
};

/** Ordenats cronològicament. */
export const ATOMIC_MODELS: AtomicModel[] = [
  {
    id: "dalton",
    name: "Dalton",
    scientist: "John Dalton",
    year: 1803,
    nickname: "bola de billar",
    description: "L'àtom és una esfera massissa i indivisible.",
    features: [
      "Tota la matèria està feta d'àtoms indivisibles.",
      "Els àtoms d'un mateix element són iguals entre ells.",
      "Els àtoms d'elements diferents tenen massa i propietats diferents.",
    ],
    limitation: "No explica l'electricitat ni que l'àtom tingui partícules a dins.",
  },
  {
    id: "thomson",
    name: "Thomson",
    scientist: "Joseph John Thomson",
    year: 1904,
    nickname: "púding de panses",
    description: "L'àtom és una esfera positiva amb electrons incrustats, com les panses d'un púding.",
    features: [
      "Va descobrir l'electró (1897), una partícula amb càrrega negativa.",
      "L'àtom és una esfera de càrrega positiva amb electrons repartits a dins.",
      "En conjunt l'àtom és neutre: càrregues positives i negatives s'equilibren.",
    ],
    limitation: "No explica on és la càrrega positiva: no hi ha cap nucli.",
  },
  {
    id: "rutherford",
    name: "Rutherford",
    scientist: "Ernest Rutherford",
    year: 1911,
    nickname: "model planetari",
    description: "L'àtom té un nucli molt petit i positiu, i els electrons giren al voltant.",
    features: [
      "Experiment de la làmina d'or: gairebé tot l'àtom és buit.",
      "Al centre hi ha un nucli molt petit, dens i de càrrega positiva.",
      "Els electrons giren al voltant del nucli, a gran distància.",
    ],
    limitation: "No explica per què els electrons no cauen cap al nucli ni per què giren en zones concretes.",
  },
  {
    id: "bohr",
    name: "Bohr",
    scientist: "Niels Henrik David Bohr",
    year: 1913,
    description: "Els electrons giren al voltant del nucli en òrbites circulars amb una energia fixa (nivells).",
    features: [
      "Els electrons només poden estar en òrbites o nivells d'energia determinats.",
      "Un electró salta a un nivell superior si absorbeix energia i en baixa si n'emet.",
      "Cada nivell admet un nombre màxim d'electrons.",
    ],
    limitation: "Només explica bé l'àtom d'hidrogen; no serveix per a àtoms amb molts electrons.",
  },
  {
    id: "schrodinger",
    name: "Schrödinger",
    scientist: "Erwin Rudolf Josef Alexander Schrödinger",
    year: 1926,
    nickname: "model quàntic o del núvol d'electrons",
    description: "Els electrons no tenen una òrbita fixa: hi ha zones (orbitals) on és probable trobar-los.",
    features: [
      "Els electrons formen un núvol al voltant del nucli.",
      "Només es pot dir on és més probable trobar-los: els orbitals.",
      "És el model actual (model quàntic).",
    ],
    limitation: "És el model vigent; és matemàticament més complex que els anteriors.",
  },
];

const BY_ID = new Map(ATOMIC_MODELS.map((m) => [m.id, m]));
export function modelById(id: string): AtomicModel {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Model atòmic desconegut: ${id}`);
  return m;
}

/** Nom del model amb l'article de la frase: «el model de Dalton». */
export const modelLabel = (m: AtomicModel) => `model de ${m.name}`;

export type OrderExercise = {
  kind: "order";
  key: string;
  prompt: string;
  /** Elements a ordenar, ja barrejats. */
  items: ChoiceOption[];
  /** Ids en l'ordre correcte (del més antic al més modern). */
  correctOrder: string[];
};

export type ModelExercise = ChoiceExercise | OrderExercise;

export type ModelAnswers = ChoiceAnswers & { order: string[] };

export const EMPTY_MODEL_ANSWERS: ModelAnswers = { ...EMPTY_CHOICE_ANSWERS, order: [] };

const KINDS = ["drawing", "scientist", "description", "feature", "year", "image", "order", "order"] as const;

function summary(m: AtomicModel): string[] {
  return [
    `Model de ${m.name} (${m.year}), proposat per ${m.scientist}${m.nickname ? ` — «${m.nickname}»` : ""}.`,
    m.description,
    `Característiques: ${m.features.join(" ")}`,
    `Limitació: ${m.limitation}`,
  ];
}

export function generateModelExercise(previous?: ModelExercise): ModelExercise {
  return generateDifferent<ModelExercise>(() => {
    const m = pick(ATOMIC_MODELS);
    const kind = pickKind(KINDS);
    const base = { kind: "choice" as const, correctId: m.id, key: `${kind}:${m.id}`, steps: summary(m) };

    switch (kind) {
      case "drawing":
        return {
          ...base,
          prompt: "De quin model atòmic és aquest dibuix?",
          visual: m.id,
          options: buildOptions(m, ATOMIC_MODELS, modelLabel),
        };
      case "scientist":
        return {
          ...base,
          prompt: "Quin científic va proposar aquest model atòmic?",
          visual: m.id,
          options: buildOptions(m, ATOMIC_MODELS, (x) => x.scientist),
        };
      case "description":
        return {
          ...base,
          prompt: `Quin model atòmic diu això? «${m.description}»`,
          options: buildOptions(m, ATOMIC_MODELS, modelLabel),
        };
      case "feature": {
        const feature = pick(m.features);
        return {
          ...base,
          key: `feature:${m.id}:${feature}`,
          prompt: `A quin model atòmic correspon aquesta característica? «${feature}»`,
          options: buildOptions(m, ATOMIC_MODELS, modelLabel),
        };
      }
      case "year":
        return {
          ...base,
          prompt: `En quin any es va proposar el model de ${m.name}?`,
          options: buildOptions(m, ATOMIC_MODELS, (x) => String(x.year)),
        };
      case "image":
        return {
          ...base,
          prompt: `Quin d'aquests dibuixos és el model de ${m.name}?`,
          imageOptions: true,
          options: buildOptions(m, ATOMIC_MODELS, modelLabel),
        };
      case "order": {
        const chosen = shuffle(ATOMIC_MODELS).slice(0, randInt(4, 5));
        const correctOrder = [...chosen].sort((a, b) => a.year - b.year).map((x) => x.id);
        let items = shuffle(chosen);
        // Que no surti ja ordenat de sèrie.
        while (items.map((x) => x.id).join() === correctOrder.join()) items = shuffle(chosen);
        return {
          kind: "order" as const,
          key: `order:${[...correctOrder].sort().join("-")}`,
          prompt: "Ordena aquests models atòmics, del més antic al més modern.",
          items: items.map((x) => ({ id: x.id, label: x.name })),
          correctOrder,
        };
      }
    }
  }, previous);
}

export function correctModelExercise(ex: ModelExercise, answers: ModelAnswers): Correction {
  if (ex.kind === "choice") return correctChoiceExercise(ex, answers);

  const name = (id: string) => modelById(id).name;
  const given = answers.order.map(name).join(" → ");
  const expected = ex.correctOrder.map(name).join(" → ");
  const ok = answers.order.length === ex.correctOrder.length && answers.order.every((id, i) => id === ex.correctOrder[i]);
  return makeCorrection(
    [field("Ordre", expected, given, ok)],
    ex.correctOrder.map((id, i) => `${i + 1}. ${modelById(id).name} (${modelById(id).year}), ${modelById(id).scientist}.`),
  );
}
