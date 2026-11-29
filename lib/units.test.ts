import { describe, expect, it } from "vitest";
import {
  EMPTY_UNIT_ANSWERS,
  PREFIXES,
  UNIT_SECTIONS,
  compoundFactor,
  convertValue,
  correctUnitExercise,
  dimensionKey,
  formatQuantity,
  generateUnitExercise,
  parseCompound,
  parseNumber,
  parseUnit,
  quantityText,
  type UnitExercise,
} from "./units";

const NBSP = " ";

describe("prefixos", () => {
  it("hi ha 12 prefixos únics, ordenats de gran a petit", () => {
    expect(PREFIXES).toHaveLength(12);
    expect(new Set(PREFIXES.map((p) => p.symbol)).size).toBe(12);
    expect(new Set(PREFIXES.map((p) => p.name)).size).toBe(12);
    const exps = PREFIXES.map((p) => p.exp);
    expect([...exps].sort((a, b) => b - a)).toEqual(exps);
  });
});

describe("parseUnit / parseCompound", () => {
  it("llegeix unitats amb prefix", () => {
    expect(parseUnit("km")).toMatchObject({ prefix: { symbol: "k" }, base: "m", power: 1 });
    expect(parseUnit("mK")).toMatchObject({ prefix: { symbol: "m" }, base: "K" });
    expect(parseUnit("dam")).toMatchObject({ prefix: { symbol: "da" }, base: "m" });
    expect(parseUnit("Mm")).toMatchObject({ prefix: { symbol: "M" }, base: "m" });
    expect(parseUnit("c€")).toMatchObject({ prefix: { symbol: "c" }, base: "€" });
    expect(parseUnit("µg")).toMatchObject({ prefix: { symbol: "µ" }, base: "g" });
    expect(parseUnit("hL")).toMatchObject({ prefix: { symbol: "h" }, base: "L" });
  });

  it("distingeix unitats sense prefix de les que en porten", () => {
    expect(parseUnit("m")).toMatchObject({ prefix: null, base: "m" });
    expect(parseUnit("h")).toMatchObject({ prefix: null, base: "h" });
    expect(parseUnit("min")).toMatchObject({ prefix: null, base: "min" });
    expect(parseUnit("dia")).toMatchObject({ prefix: null, base: "dia" });
    expect(parseUnit("K")).toMatchObject({ prefix: null, base: "K" });
    expect(parseUnit("ms")).toMatchObject({ prefix: { symbol: "m" }, base: "s" });
  });

  it("llegeix potències", () => {
    expect(parseUnit("dm³")).toMatchObject({ prefix: { symbol: "d" }, base: "m", power: 3 });
    expect(parseUnit("km²")).toMatchObject({ base: "m", power: 2 });
  });

  it("llegeix unitats compostes", () => {
    const c = parseCompound("mm·cg/s");
    expect(c.num).toHaveLength(2);
    expect(c.den).toHaveLength(1);
    expect(parseCompound("m³").den).toHaveLength(0);
  });

  it("rebutja unitats desconegudes", () => {
    expect(() => parseUnit("xyz")).toThrow();
  });

  it("la dimensió distingeix magnituds i identifica el litre amb el m³", () => {
    expect(dimensionKey(parseCompound("km/h"))).toBe(dimensionKey(parseCompound("m/s")));
    expect(dimensionKey(parseCompound("L"))).toBe(dimensionKey(parseCompound("dm³")));
    expect(dimensionKey(parseCompound("m"))).not.toBe(dimensionKey(parseCompound("m²")));
    expect(dimensionKey(parseCompound("m/s"))).not.toBe(dimensionKey(parseCompound("m")));
  });

  it("el factor de km/h és 1000/3600 m/s", () => {
    expect(compoundFactor(parseCompound("km/h"))).toBeCloseTo(1000 / 3600, 10);
  });
});

describe("convertValue: exercicis del llibre", () => {
  const cases: [number, string, string, number][] = [
    // 17
    [55, "km", "dm", 550000],
    [430, "cg", "dag", 0.43],
    [0.23, "hL", "cL", 2300],
    [3.4, "s", "ms", 3400],
    [0.25, "Mm", "dm", 2500000],
    [2500, "s", "ks", 2.5],
    [3, "g", "µg", 3000000],
    [25, "K", "mK", 25000],
    [25, "c€", "€", 0.25],
    [3.6, "M€", "€", 3600000],
    // 18
    [1, "h", "ks", 3.6],
    // 19
    [54, "km/h", "m/s", 15],
    [20, "m/s", "km/h", 72],
    [3000, "m²", "km²", 0.003],
    [5, "hm³", "m³", 5000000],
    [0.5, "L", "cm³", 500],
    [126, "mm·cg/s", "µm·g/h", 4536000],
    [72, "mg/h", "kg/dia", 0.001728],
    [0.25, "€/L", "k€/m³", 0.25],
    [3.5, "cL/s", "m³/h", 0.126],
    [23, "c€/kW", "€/MW", 230],
    // 20, 21
    [330, "m/s", "km/h", 1188],
    [0.215, "hm³/s", "m³/s", 215000],
    // exemples de la teoria
    [3200, "m", "km", 3.2],
    [3, "setmana", "min", 30240],
    [72, "km/h", "m/s", 20],
    [5, "m²", "cm²", 50000],
    [30, "m³", "L", 30000],
    [30, "m³", "kL", 30],
  ];
  it.each(cases)("%s %s → %s = %s", (value, from, to, expected) => {
    expect(convertValue(value, from, to)).toBeCloseTo(expected, 9);
    expect(convertValue(value, from, to) / expected).toBeCloseTo(1, 9);
  });
});

describe("formatQuantity", () => {
  it("usa coma decimal i espais de milers a partir de cinc xifres", () => {
    expect(formatQuantity(30240)).toBe(`30${NBSP}240`);
    expect(formatQuantity(4536000)).toBe(`4${NBSP}536${NBSP}000`);
    expect(formatQuantity(2500)).toBe("2500");
    expect(formatQuantity(0.126)).toBe("0,126");
    expect(formatQuantity(3.2)).toBe("3,2");
    expect(formatQuantity(0.001728)).toBe("0,001728");
  });

  it("no mostra errors de coma flotant", () => {
    expect(formatQuantity(0.1 + 0.2)).toBe("0,3");
    expect(formatQuantity(1 / 0.01)).toBe("100");
  });

  it("passa a notació científica per a nombres extrems", () => {
    expect(formatQuantity(1e-7)).toBe("1·10⁻⁷");
    expect(formatQuantity(1.5e-9)).toBe("1,5·10⁻⁹");
    expect(formatQuantity(2e15)).toBe("2·10¹⁵");
  });
});

describe("parseNumber", () => {
  it("accepta coma, punt i espais", () => {
    expect(parseNumber("30240")).toBe(30240);
    expect(parseNumber("30 240")).toBe(30240);
    expect(parseNumber(`30${NBSP}240`)).toBe(30240);
    expect(parseNumber("0,126")).toBe(0.126);
    expect(parseNumber("0.126")).toBe(0.126);
    expect(parseNumber(",5")).toBe(0.5);
  });

  it("accepta notació científica", () => {
    expect(parseNumber("1,728e-3")).toBeCloseTo(0.001728, 12);
    expect(parseNumber("1,728·10^-3")).toBeCloseTo(0.001728, 12);
    expect(parseNumber("1,728·10⁻³")).toBeCloseTo(0.001728, 12);
    expect(parseNumber("1,728x10-3")).toBeCloseTo(0.001728, 12);
    expect(parseNumber("2·10−2")).toBeCloseTo(0.02, 12);
    expect(parseNumber("5·10³")).toBe(5000);
  });

  it("rebutja el que no és un nombre", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("  ")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("12 m")).toBeNull();
    expect(parseNumber("1,2,3")).toBeNull();
    expect(parseNumber("-5")).toBeNull();
  });
});

describe("quantityText", () => {
  it("posa el plural dels noms de temps", () => {
    expect(quantityText(3, "setmana")).toBe("3 setmanes");
    expect(quantityText(1, "dia")).toBe("1 dia");
    expect(quantityText(2, "mes")).toBe("2 mesos");
    expect(quantityText(5, "any")).toBe("5 anys");
  });

  it("no toca la resta d'unitats", () => {
    expect(quantityText(72, "km/h")).toBe("72 km/h");
    expect(quantityText(5, "min")).toBe("5 min");
    expect(quantityText(3, "dia/m")).toBe("3 dia/m");
  });
});

describe("generador d'exercicis", () => {
  for (const { id, title } of UNIT_SECTIONS) {
    describe(title, () => {
      const exercises: UnitExercise[] = [];
      let previous: UnitExercise | undefined;
      for (let i = 0; i < 3000; i++) {
        const ex = generateUnitExercise(id, previous);
        exercises.push(ex);
        previous = ex;
      }

      it("no repeteix l'exercici anterior", () => {
        for (let i = 1; i < exercises.length; i++) expect(exercises[i].key).not.toBe(exercises[i - 1].key);
      });

      it("tots són de l'apartat", () => {
        expect(exercises.every((e) => e.section === id)).toBe(true);
      });

      it("les unitats d'origen i de destinació tenen la mateixa dimensió, parella a parella", () => {
        for (const ex of exercises) {
          if (ex.kind !== "convert") continue;
          const from = parseCompound(ex.from);
          const to = parseCompound(ex.to);
          expect(from.num).toHaveLength(to.num.length);
          expect(from.den).toHaveLength(to.den.length);
          expect(dimensionKey(from)).toBe(dimensionKey(to));
          from.num.forEach((u, i) => {
            expect(dimensionKey({ num: [u], den: [] })).toBe(dimensionKey({ num: [to.num[i]], den: [] }));
          });
          from.den.forEach((u, i) => {
            expect(dimensionKey({ num: [u], den: [] })).toBe(dimensionKey({ num: [to.den[i]], den: [] }));
          });
        }
      });

      it("les respostes són llegibles", () => {
        for (const ex of exercises) {
          if (ex.kind === "prefix") continue;
          expect(ex.answer).toBeGreaterThanOrEqual(1e-4);
          expect(ex.answer).toBeLessThanOrEqual(1e10);
          expect(Number(ex.answer.toPrecision(6))).toBe(Number(ex.answer.toPrecision(12)));
        }
      });

      it("la resposta correcta s'accepta en diferents formats i la incorrecta no", () => {
        for (const ex of exercises) {
          if (ex.kind === "prefix") {
            const good = correctUnitExercise(ex, { value: "", choice: ex.correctId });
            expect(good.ok).toBe(true);
            const wrong = ex.options.find((o) => o.id !== ex.correctId)!;
            expect(correctUnitExercise(ex, { value: "", choice: wrong.id }).ok).toBe(false);
            expect(correctUnitExercise(ex, EMPTY_UNIT_ANSWERS).ok).toBe(false);
            continue;
          }
          const formatted = formatQuantity(ex.answer);
          expect(correctUnitExercise(ex, { value: formatted, choice: null }).ok).toBe(true);
          expect(correctUnitExercise(ex, { value: String(ex.answer), choice: null }).ok).toBe(true);
          expect(correctUnitExercise(ex, { value: String(ex.answer).replace(".", ","), choice: null }).ok).toBe(true);
          expect(correctUnitExercise(ex, { value: String(ex.answer * 10), choice: null }).ok).toBe(false);
          expect(correctUnitExercise(ex, { value: String(ex.answer / 10), choice: null }).ok).toBe(false);
          expect(correctUnitExercise(ex, EMPTY_UNIT_ANSWERS).ok).toBe(false);
        }
      });

      it("la resolució té passos i el resultat final coincideix amb la resposta", () => {
        for (const ex of exercises) {
          const c = correctUnitExercise(ex, EMPTY_UNIT_ANSWERS);
          expect(c.steps.length).toBeGreaterThanOrEqual(2);
          expect(c.steps.every((s) => s.trim().length > 0 && !s.includes("NaN") && !s.includes("undefined"))).toBe(true);
          if (ex.kind !== "prefix") {
            expect(c.steps.join("\n")).toContain(formatQuantity(ex.answer));
            expect(c.fields[0].expected).toContain(formatQuantity(ex.answer));
          }
        }
      });
    });
  }

  it("els exercicis de prefix tenen opcions úniques i només una de correcta", () => {
    const prefixes: UnitExercise[] = [];
    for (let i = 0; i < 500; i++) prefixes.push(generateUnitExercise("prefixos"));
    const questions = prefixes.filter((e) => e.kind === "prefix");
    expect(questions.length).toBeGreaterThan(50);
    for (const ex of questions) {
      if (ex.kind !== "prefix") continue;
      expect(ex.options).toHaveLength(4);
      expect(new Set(ex.options.map((o) => o.label)).size).toBe(4);
      expect(ex.options.filter((o) => o.id === ex.correctId)).toHaveLength(1);
    }
  });

  it("l'apartat de capacitat inclou el problema de la piscina", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(generateUnitExercise("capacitat").kind);
    expect(seen).toEqual(new Set(["convert", "pool"]));
  });

  it("la piscina de 5 × 3 × 2 m són 30 000 L", () => {
    const pool: UnitExercise = { kind: "pool", section: "capacitat", key: "p", a: 5, b: 3, c: 2, answer: 30000 };
    expect(correctUnitExercise(pool, { value: "30000", choice: null }).ok).toBe(true);
    expect(correctUnitExercise(pool, { value: "30 000", choice: null }).ok).toBe(true);
  });
});

describe("resolució d'un exemple del llibre", () => {
  it("72 km/h → m/s explica els dos factors", () => {
    const ex: UnitExercise = {
      kind: "convert",
      section: "derivades",
      key: "k",
      value: 72,
      from: "km/h",
      to: "m/s",
      answer: 20,
    };
    const text = correctUnitExercise(ex, { value: "20", choice: null }).steps.join("\n");
    expect(text).toContain("(1000 m / 1 km)");
    expect(text).toContain("(1 h / 3600 s)");
    expect(text).toContain("72 · 1000 ÷ 3600 = 20");
  });

  it("240 c€/kW → €/MW multiplica o divideix segons el factor", () => {
    const ex: UnitExercise = {
      kind: "convert",
      section: "derivades",
      key: "k",
      value: 240,
      from: "c€/kW",
      to: "€/MW",
      answer: 2400,
    };
    const text = correctUnitExercise(ex, { value: "2400", choice: null }).steps.join("\n");
    expect(text).toContain("(1 € / 100 c€)");
    expect(text).toContain("(1000 kW / 1 MW)");
    expect(text).toContain(`240 ÷ 100 · 1000 = 2${NBSP}400`.replace(NBSP, ""));
  });

  it("5 m² → cm² eleva el factor al quadrat", () => {
    const ex: UnitExercise = {
      kind: "convert",
      section: "superior",
      key: "k",
      value: 5,
      from: "m²",
      to: "cm²",
      answer: 50000,
    };
    const text = correctUnitExercise(ex, { value: "50000", choice: null }).steps.join("\n");
    expect(text).toContain("(100 cm / 1 m)²");
    expect(text).toContain(`10${NBSP}000`);
  });
});
