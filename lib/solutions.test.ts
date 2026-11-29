import { describe, expect, it } from "vitest";
import {
  EMPTY_SOLUTION_ANSWERS,
  SOLUTION_SECTIONS,
  correctSolutionExercise,
  de,
  generateSolutionExercise,
  type CalcQuestion,
  type SolutionExercise,
} from "./solutions";
import { formatQuantity } from "./units";

describe("de", () => {
  it("posa d' davant de vocal", () => {
    expect(de("sal")).toBe("de sal");
    expect(de("alcohol")).toBe("d'alcohol");
    expect(de("ibuprofèn")).toBe("d'ibuprofèn");
    expect(de("sulfat de coure")).toBe("de sulfat de coure");
  });
});

describe("generador d'exercicis", () => {
  for (const { id, title } of SOLUTION_SECTIONS) {
    describe(title, () => {
      const exercises: SolutionExercise[] = [];
      let previous: SolutionExercise | undefined;
      for (let i = 0; i < 3000; i++) {
        const ex = generateSolutionExercise(id, previous);
        exercises.push(ex);
        previous = ex;
      }

      it("no repeteix l'anterior i és de l'apartat", () => {
        for (let i = 0; i < exercises.length; i++) {
          expect(exercises[i].section).toBe(id);
          if (i > 0) expect(exercises[i].key).not.toBe(exercises[i - 1].key);
        }
      });

      it("té resolució sense errors de format", () => {
        for (const ex of exercises) {
          expect(ex.steps.length).toBeGreaterThanOrEqual(1);
          expect(ex.prompt.length).toBeGreaterThan(10);
          for (const s of [ex.prompt, ...ex.steps]) {
            expect(s).not.toMatch(/NaN|undefined|Infinity|\?\?/);
          }
        }
      });

      it("accepta la resposta correcta i rebutja les incorrectes", () => {
        for (const ex of exercises) {
          if (ex.kind === "choice") {
            expect(correctSolutionExercise(ex, { value: "", choice: ex.correctId }).ok).toBe(true);
            const wrong = ex.options.find((o) => o.id !== ex.correctId)!;
            expect(correctSolutionExercise(ex, { value: "", choice: wrong.id }).ok).toBe(false);
            expect(correctSolutionExercise(ex, EMPTY_SOLUTION_ANSWERS).ok).toBe(false);
            expect(new Set(ex.options.map((o) => o.id)).size).toBe(ex.options.length);
            expect(new Set(ex.options.map((o) => o.label)).size).toBe(ex.options.length);
            expect(ex.options.some((o) => o.id === ex.correctId)).toBe(true);
          } else {
            expect(correctSolutionExercise(ex, { value: formatQuantity(ex.answer), choice: null }).ok).toBe(true);
            expect(correctSolutionExercise(ex, { value: String(ex.answer), choice: null }).ok).toBe(true);
            expect(correctSolutionExercise(ex, { value: String(ex.answer).replace(".", ","), choice: null }).ok).toBe(true);
            expect(correctSolutionExercise(ex, { value: String(ex.answer * 10), choice: null }).ok).toBe(false);
            expect(correctSolutionExercise(ex, { value: String(ex.answer + 1), choice: null }).ok).toBe(false);
            expect(correctSolutionExercise(ex, EMPTY_SOLUTION_ANSWERS).ok).toBe(false);
          }
        }
      });
    });
  }

  it("els càlculs són coherents: la resposta surt de les dades de l'enunciat", () => {
    const calcs: CalcQuestion[] = [];
    for (let i = 0; i < 2000; i++) {
      const ex = generateSolutionExercise("concentracio");
      if (ex.kind === "calc") calcs.push(ex);
    }
    for (const ex of calcs) {
      expect(ex.answer).toBeGreaterThan(0);
      expect(["%", "g", "mL", "L", "g/L"]).toContain(ex.unit);
      if (ex.unit === "%") {
        expect(ex.answer).toBeGreaterThanOrEqual(2);
        expect(ex.answer).toBeLessThanOrEqual(40);
      }
      // L'última línia de la resolució repeteix el resultat.
      expect(ex.steps[ex.steps.length - 1]).toContain(formatQuantity(ex.answer));
    }
  });

  it("surten tots els tipus de pregunta", () => {
    const kinds = new Set<string>();
    for (let i = 0; i < 600; i++) {
      const ex = generateSolutionExercise("dissolucions");
      kinds.add(ex.key.split(":")[0]);
    }
    expect(kinds).toEqual(new Set(["classify", "role", "def"]));
    const calc = new Set<string>();
    for (let i = 0; i < 600; i++) calc.add(generateSolutionExercise("concentracio").key.split(":")[0]);
    expect(calc).toEqual(new Set(["pm", "pv", "c"]));
  });
});

describe("classificació de dissolucions", () => {
  it("40 g/L de solubilitat: 15 g/L és diluïda i 40 g/L és saturada", () => {
    const seen = new Map<string, string>();
    for (let i = 0; i < 4000; i++) {
      const ex = generateSolutionExercise("dissolucions");
      if (ex.kind === "choice" && ex.key.startsWith("classify:40:")) seen.set(ex.key, ex.correctId);
    }
    for (const [key, cls] of seen) {
      const y = Number(key.split(":")[2]);
      if (y <= 16) expect(cls).toBe("diluida");
      else if (y >= 30 && y < 40) expect(cls).toBe("concentrada");
      else if (y >= 40) expect(cls).toBe("saturada");
      else throw new Error(`valor ambigu generat: ${y}`);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
});

describe("exemples del llibre", () => {
  const ex = (answer: number, unit: string): SolutionExercise => ({
    kind: "calc",
    section: "concentracio",
    key: "k",
    prompt: "p",
    unit,
    answer,
    steps: ["s"],
  });

  it("ibuprofèn: 0,5 g / 2 g · 100 = 25 %", () => {
    expect((0.5 / 2) * 100).toBe(25);
    expect(correctSolutionExercise(ex(25, "%"), { value: "25", choice: null }).ok).toBe(true);
    expect(correctSolutionExercise(ex(25, "%"), { value: "25 %", choice: null }).ok).toBe(false);
  });

  it("beguda: 15 · 200 mL / 100 = 30 mL", () => {
    expect((15 * 200) / 100).toBe(30);
  });

  it("aigua de mar: 21 g / 30 g/L = 0,7 L = 700 mL", () => {
    expect(21 / 30).toBeCloseTo(0.7, 12);
    expect(correctSolutionExercise(ex(700, "mL"), { value: "700", choice: null }).ok).toBe(true);
  });
});
