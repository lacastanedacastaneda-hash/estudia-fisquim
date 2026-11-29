import { describe, expect, it } from "vitest";
import { EMPTY_LAB_ANSWERS, LAB_ITEMS, correctLabExercise, generateLabExercise } from "./lab-material";

describe("LAB_ITEMS", () => {
  it("has unique ids, names and uses", () => {
    for (const key of ["id", "name", "use", "task", "the"] as const) {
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
        expect(ex.prompt).toContain(item.the);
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
