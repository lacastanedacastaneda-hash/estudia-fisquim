"use client";

import { createContext, useContext } from "react";
import type { Correction } from "@/lib/exercise";

/**
 * Dins de l'examen simulat, els quizzes dels mòduls no compten al marcador del
 * mòdul ni generen un exercici nou: avisen l'examen del resultat i de quan
 * l'alumne passa a la pregunta següent.
 */
export type ExamHooks = {
  onResult: (moduleId: string, correction: Correction) => void;
  onNext: () => void;
  /** Text del botó que passa a la pregunta següent. */
  nextLabel: string;
};

export const ExamContext = createContext<ExamHooks | null>(null);

export function useExamHooks(): ExamHooks | null {
  return useContext(ExamContext);
}
