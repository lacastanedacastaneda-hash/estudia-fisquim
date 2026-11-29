import { describe, expect, it } from "vitest";
import { EMPTY_PICTOGRAM_ANSWERS, PICTOGRAMS, correctPictogramExercise, generatePictogramExercise } from "./pictograms";

describe("PICTOGRAMS", () => {
  it("has the nine GHS pictograms with unique ids, names, meanings and precautions", () => {
    expect(PICTOGRAMS).toHaveLength(9);
    for (const key of ["id", "name", "meaning", "precaution", "examples"] as const) {
      expect(new Set(PICTOGRAMS.map((p) => p[key])).size).toBe(9);
    }
  });
});

describe("generatePictogramExercise", () => {
  it("builds valid, never-repeating questions", () => {
    let prev = generatePictogramExercise();
    for (let i = 0; i < 2000; i++) {
      const ex = generatePictogramExercise(prev);
      expect(ex.key).not.toBe(prev.key);
      expect(ex.options).toHaveLength(4);
      expect(new Set(ex.options.map((o) => o.id)).size).toBe(4);
      expect(new Set(ex.options.map((o) => o.label)).size).toBe(4);
      expect(ex.options.filter((o) => o.id === ex.correctId)).toHaveLength(1);
      expect(PICTOGRAMS.some((p) => p.id === ex.correctId)).toBe(true);
      // Un enunciat o bé té dibuix, o bé les opcions són dibuixos, o bé és una pregunta d'exemples.
      expect(Boolean(ex.visual) || ex.imageOptions || ex.key.startsWith("example")).toBe(true);
      expect(ex.steps.length).toBeGreaterThan(0);
      prev = ex;
    }
  });

  it("grades the answer", () => {
    const ex = generatePictogramExercise();
    expect(correctPictogramExercise(ex, { choice: ex.correctId }).ok).toBe(true);
    const wrong = ex.options.find((o) => o.id !== ex.correctId)!;
    expect(correctPictogramExercise(ex, { choice: wrong.id }).ok).toBe(false);
    expect(correctPictogramExercise(ex, EMPTY_PICTOGRAM_ANSWERS).ok).toBe(false);
  });
});
