import { describe, expect, it } from "vitest";
import {
  ATOMIC_MODELS,
  EMPTY_MODEL_ANSWERS,
  correctModelExercise,
  generateModelExercise,
  type ModelExercise,
  type OrderExercise,
} from "./atomic-models";

describe("ATOMIC_MODELS", () => {
  it("is in chronological order with unique ids and years", () => {
    const years = ATOMIC_MODELS.map((m) => m.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(new Set(years).size).toBe(ATOMIC_MODELS.length);
    expect(new Set(ATOMIC_MODELS.map((m) => m.id)).size).toBe(ATOMIC_MODELS.length);
    expect(ATOMIC_MODELS.map((m) => m.name)).toEqual(["Dalton", "Thomson", "Rutherford", "Bohr", "Schrödinger"]);
  });
});

describe("generateModelExercise", () => {
  it("builds valid, never-repeating questions", () => {
    let prev: ModelExercise | undefined;
    const kinds = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const ex = generateModelExercise(prev);
      if (prev) expect(ex.key).not.toBe(prev.key);
      kinds.add(ex.key.split(":")[0]);
      if (ex.kind === "choice") {
        expect(ex.options.length).toBeGreaterThanOrEqual(4);
        expect(new Set(ex.options.map((o) => o.label)).size).toBe(ex.options.length);
        expect(ex.options.filter((o) => o.id === ex.correctId)).toHaveLength(1);
      } else {
        expect(ex.items.length).toBeGreaterThanOrEqual(4);
        expect(ex.correctOrder).toHaveLength(ex.items.length);
        expect(ex.items.map((x) => x.id).join()).not.toBe(ex.correctOrder.join());
        const years = ex.correctOrder.map((id) => ATOMIC_MODELS.find((m) => m.id === id)!.year);
        expect(years).toEqual([...years].sort((a, b) => a - b));
      }
      prev = ex;
    }
    expect([...kinds].sort()).toEqual(["description", "drawing", "feature", "image", "order", "scientist", "year"]);
  });

  it("grades choice questions", () => {
    for (let i = 0; i < 50; i++) {
      const ex = generateModelExercise();
      if (ex.kind !== "choice") continue;
      expect(correctModelExercise(ex, { ...EMPTY_MODEL_ANSWERS, choice: ex.correctId }).ok).toBe(true);
      expect(correctModelExercise(ex, EMPTY_MODEL_ANSWERS).ok).toBe(false);
    }
  });
});

describe("correctModelExercise (order)", () => {
  const ex: OrderExercise = {
    kind: "order",
    key: "order:x",
    prompt: "",
    items: [
      { id: "bohr", label: "Bohr" },
      { id: "dalton", label: "Dalton" },
      { id: "rutherford", label: "Rutherford" },
      { id: "thomson", label: "Thomson" },
    ],
    correctOrder: ["dalton", "thomson", "rutherford", "bohr"],
  };

  it("accepts only the exact chronological order", () => {
    const ok = correctModelExercise(ex, { choice: null, order: ["dalton", "thomson", "rutherford", "bohr"] });
    expect(ok.ok).toBe(true);
    const wrong = correctModelExercise(ex, { choice: null, order: ["dalton", "thomson", "bohr", "rutherford"] });
    expect(wrong.ok).toBe(false);
    expect(wrong.fields[0].expected).toBe("Dalton → Thomson → Rutherford → Bohr");
    expect(wrong.steps[2]).toContain("1911");
  });

  it("rejects an incomplete order", () => {
    expect(correctModelExercise(ex, { choice: null, order: ["dalton"] }).ok).toBe(false);
  });
});
