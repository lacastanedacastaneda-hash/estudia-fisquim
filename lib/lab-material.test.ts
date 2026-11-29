import { describe, expect, it } from "vitest";
import { EMPTY_LAB_ANSWERS, LAB_ITEMS, correctLabExercise, generateLabExercise } from "./lab-material";

const TEXTBOOK_NAMES = [
  "Vas de precipitats", "Vidre de rellotge", "Espàtules", "Pinça", "Flascó rentador", "Càpsula de porcellana",
  "Trípode", "Embut", "Morter", "Proveta", "Reixeta", "Suport", "Gradeta", "Comptagotes", "Pipeta",
  "Pinces de gresol", "Termòmetre", "Escombreta", "Encenedor Bunsen", "Cristal·litzador", "Tub d'assaig",
  "Embut de decantació", "Refrigerant", "Vareta", "Matràs d'Erlenmeyer", "Matràs rodó", "Matràs de destil·lació",
  "Matràs aforat", "Bureta",
];

describe("LAB_ITEMS", () => {
  it("has exactly the 29 instruments of the textbook page, in order", () => {
    expect(LAB_ITEMS.map((i) => i.name)).toEqual(TEXTBOOK_NAMES);
  });

  it("has unique ids, names and uses", () => {
    for (const key of ["id", "name", "use", "task"] as const) {
      expect(new Set(LAB_ITEMS.map((i) => i[key])).size).toBe(LAB_ITEMS.length);
    }
  });
});

describe("generateLabExercise", () => {
  it("builds valid, never-repeating questions", () => {
    let prev = generateLabExercise();
    for (let i = 0; i < 2000; i++) {
      const ex = generateLabExercise(prev);
      expect(ex.key).not.toBe(prev.key);
      expect(ex.options).toHaveLength(4);
      expect(new Set(ex.options.map((o) => o.label)).size).toBe(4);
      expect(ex.options.filter((o) => o.id === ex.correctId)).toHaveLength(1);
      expect(LAB_ITEMS.some((x) => x.id === ex.correctId)).toBe(true);
      if (ex.key.startsWith("task")) {
        const item = LAB_ITEMS.find((x) => x.id === ex.correctId)!;
        expect(ex.prompt).toContain(item.task);
      }
      if (ex.key.startsWith("image")) {
        const item = LAB_ITEMS.find((x) => x.id === ex.correctId)!;
        expect(ex.imageOptions).toBe(true);
        expect(ex.prompt).toContain(item.name);
      }
      prev = ex;
    }
  });

  it("grades the answer", () => {
    const ex = generateLabExercise();
    expect(correctLabExercise(ex, { choice: ex.correctId }).ok).toBe(true);
    expect(correctLabExercise(ex, EMPTY_LAB_ANSWERS).ok).toBe(false);
  });
});
