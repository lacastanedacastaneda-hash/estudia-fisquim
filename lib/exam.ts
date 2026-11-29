import type { Correction } from "./exercise";
import { shuffle } from "./choice";

// Lògica pura de l'examen simulat: quines preguntes cauen, resultats i temps.

export const EXAM_MINUTES = 60;
export const EXAM_SECONDS = EXAM_MINUTES * 60;

export type ExamBlueprint = { moduleId: string; count: number }[];

/** Quantes preguntes cauen de cada tema (20 en total). */
export const EXAM_BLUEPRINT: ExamBlueprint = [
  { moduleId: "formulacio", count: 4 },
  { moduleId: "pictogrames", count: 2 },
  { moduleId: "material", count: 2 },
  { moduleId: "models", count: 2 },
  { moduleId: "taula", count: 2 },
  { moduleId: "ions", count: 2 },
  { moduleId: "isotops", count: 2 },
  { moduleId: "massa", count: 2 },
  { moduleId: "configuracio", count: 2 },
];

/** Llista barrejada d'ids de mòdul, un per pregunta, evitant el mateix tema dues vegades seguides. */
export function buildExamPlan(blueprint: ExamBlueprint = EXAM_BLUEPRINT): string[] {
  const all = blueprint.flatMap((b) => Array<string>(b.count).fill(b.moduleId));
  let best = shuffle(all);
  for (let attempt = 0; attempt < 200; attempt++) {
    const plan = shuffle(all);
    if (plan.every((id, i) => i === 0 || id !== plan[i - 1])) return plan;
    best = plan;
  }
  return best;
}

export type ExamResult = { moduleId: string; correction: Correction };

export type ExamSummary = {
  correct: number;
  total: number;
  /** Nota sobre 10, amb un decimal. */
  grade: number;
  answered: number;
  byModule: { moduleId: string; correct: number; total: number }[];
};

/** Resum d'un examen: les preguntes no respostes compten com a errors. */
export function summarizeExam(plan: readonly string[], results: readonly ExamResult[]): ExamSummary {
  const order: string[] = [];
  const byModule = new Map<string, { moduleId: string; correct: number; total: number }>();
  for (const id of plan) {
    if (!byModule.has(id)) {
      byModule.set(id, { moduleId: id, correct: 0, total: 0 });
      order.push(id);
    }
    byModule.get(id)!.total++;
  }
  let correct = 0;
  for (const r of results) {
    if (r.correction.ok) {
      correct++;
      const m = byModule.get(r.moduleId);
      if (m) m.correct++;
    }
  }
  const total = plan.length;
  return {
    correct,
    total,
    grade: total ? Math.round((correct / total) * 100) / 10 : 0,
    answered: results.length,
    byModule: order.map((id) => byModule.get(id)!),
  };
}

/** Segons → «mm:ss». */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/** Segons que queden d'un examen que va començar a `startedAt` (ms). */
export function secondsLeft(startedAt: number, now: number, limit = EXAM_SECONDS): number {
  return Math.max(0, limit - Math.floor((now - startedAt) / 1000));
}
