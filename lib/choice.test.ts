import { describe, expect, it } from "vitest";
import { buildOptions, correctChoiceExercise, generateDifferent, shuffle, type ChoiceExercise } from "./choice";

const POOL = ["a", "b", "c", "d", "e"].map((id) => ({ id, name: id.toUpperCase() }));

describe("shuffle", () => {
  it("keeps the same items and does not touch the input", () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("buildOptions", () => {
  it("includes the correct item once, with distinct labels", () => {
    for (let i = 0; i < 500; i++) {
      const options = buildOptions(POOL[2], POOL, (x) => x.name);
      expect(options).toHaveLength(4);
      expect(options.filter((o) => o.id === "c")).toHaveLength(1);
      expect(new Set(options.map((o) => o.label)).size).toBe(4);
    }
  });

  it("skips distractors that have the same label as the correct one", () => {
    const pool = [
      { id: "x", name: "igual" },
      { id: "y", name: "igual" },
      { id: "z", name: "altre" },
    ];
    const options = buildOptions(pool[0], pool, (p) => p.name);
    expect(options.map((o) => o.label).sort()).toEqual(["altre", "igual"]);
  });
});

describe("generateDifferent", () => {
  it("never repeats the previous key", () => {
    let prev = generateDifferent(() => ({ key: String(Math.floor(Math.random() * 3)) }));
    for (let i = 0; i < 500; i++) {
      const next = generateDifferent(() => ({ key: String(Math.floor(Math.random() * 3)) }), prev);
      expect(next.key).not.toBe(prev.key);
      prev = next;
    }
  });
});

describe("correctChoiceExercise", () => {
  const ex: ChoiceExercise = {
    kind: "choice",
    key: "k",
    prompt: "?",
    options: [
      { id: "a", label: "Una" },
      { id: "b", label: "Dues" },
    ],
    correctId: "b",
    steps: ["Pas"],
  };

  it("grades the chosen option", () => {
    expect(correctChoiceExercise(ex, { choice: "b" }).ok).toBe(true);
    const wrong = correctChoiceExercise(ex, { choice: "a" });
    expect(wrong.ok).toBe(false);
    expect(wrong.fields[0]).toMatchObject({ expected: "Dues", given: "Una" });
    expect(wrong.steps).toEqual(["Pas"]);
  });

  it("treats no answer as wrong", () => {
    expect(correctChoiceExercise(ex, { choice: null }).ok).toBe(false);
  });
});
