import { field, makeCorrection, type Correction } from "./exercise";
import { pick } from "./random";

// Exercicis de resposta tancada (tria una opció), compartits pels mòduls de
// pictogrames, material de laboratori i models atòmics.

export type ChoiceOption = { id: string; label: string };

export type ChoiceExercise = {
  kind: "choice";
  /** Identifica la pregunta per no repetir-la dues vegades seguides. */
  key: string;
  prompt: string;
  /** Id del dibuix que es mostra a l'enunciat (opcional). */
  visual?: string;
  /** Si és cert, les opcions es mostren com a dibuixos: l'id de cada opció és l'id del dibuix. */
  imageOptions?: boolean;
  options: ChoiceOption[];
  correctId: string;
  steps: string[];
};

export type ChoiceAnswers = { choice: string | null };

export const EMPTY_CHOICE_ANSWERS: ChoiceAnswers = { choice: null };

/** Barreja una còpia de la llista (Fisher–Yates). */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Opcions d'un exercici: la correcta més distractors presos de `pool`
 * (sense repetir etiquetes), barrejades. Si no n'hi ha prou, en retorna menys.
 */
export function buildOptions<T extends { id: string }>(
  correct: T,
  pool: readonly T[],
  label: (item: T) => string,
  count = 4,
): ChoiceOption[] {
  const correctLabel = label(correct);
  const seen = new Set<string>([correctLabel]);
  const distractors: T[] = [];
  for (const item of shuffle(pool)) {
    const l = label(item);
    if (item.id === correct.id || seen.has(l)) continue;
    seen.add(l);
    distractors.push(item);
    if (distractors.length === count - 1) break;
  }
  return shuffle([correct, ...distractors]).map((item) => ({ id: item.id, label: label(item) }));
}

/** Repeteix `make` fins que dona una pregunta diferent de l'anterior. */
export function generateDifferent<E extends { key: string }>(make: () => E, previous?: E): E {
  for (let i = 0; i < 100; i++) {
    const exercise = make();
    if (!previous || exercise.key !== previous.key) return exercise;
  }
  return make();
}

/** Tria una de les maneres de formular la pregunta. */
export function pickKind<K extends string>(kinds: readonly K[]): K {
  return pick(kinds);
}

export function correctChoiceExercise(ex: ChoiceExercise, answers: ChoiceAnswers): Correction {
  const correct = ex.options.find((o) => o.id === ex.correctId);
  const given = ex.options.find((o) => o.id === answers.choice);
  return makeCorrection(
    [field("Resposta", correct?.label ?? ex.correctId, given?.label ?? "", answers.choice === ex.correctId)],
    ex.steps,
  );
}
