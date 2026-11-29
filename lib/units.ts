import { shuffle } from "./choice";
import { field, makeCorrection, type Correction } from "./exercise";
import { superscript } from "./notation";
import { pick, randInt } from "./random";

// Lògica del mòdul de conversió d'unitats: prefixos, temps, magnituds derivades,
// magnituds d'ordre superior (m², m³) i capacitat (litres).

// ───────────────────────── Prefixos ─────────────────────────

export type Prefix = { name: string; symbol: string; exp: number };

/** Prefixos del llibre, de més gran a més petit. */
export const PREFIXES: Prefix[] = [
  { name: "tera", symbol: "T", exp: 12 },
  { name: "giga", symbol: "G", exp: 9 },
  { name: "mega", symbol: "M", exp: 6 },
  { name: "quilo", symbol: "k", exp: 3 },
  { name: "hecto", symbol: "h", exp: 2 },
  { name: "deca", symbol: "da", exp: 1 },
  { name: "deci", symbol: "d", exp: -1 },
  { name: "centi", symbol: "c", exp: -2 },
  { name: "mil·li", symbol: "m", exp: -3 },
  { name: "micro", symbol: "µ", exp: -6 },
  { name: "nano", symbol: "n", exp: -9 },
  { name: "pico", symbol: "p", exp: -12 },
];

export function powerText(exp: number): string {
  return `10${superscript(String(exp))}`;
}

// ───────────────────────── Unitats ─────────────────────────

type BaseUnit = {
  /** Dimensió física: a cada magnitud li correspon un exponent (el litre és m³). */
  dim: Record<string, number>;
  /** Factor per passar a la unitat de referència de la dimensió (m, g, s, m³…). */
  factor: number;
  /** Admet prefixos (km, mg…) o no (h, min, dia…). */
  prefixable: boolean;
};

const BASES: Record<string, BaseUnit> = {
  m: { dim: { m: 1 }, factor: 1, prefixable: true },
  g: { dim: { g: 1 }, factor: 1, prefixable: true },
  L: { dim: { m: 3 }, factor: 1e-3, prefixable: true },
  s: { dim: { s: 1 }, factor: 1, prefixable: true },
  K: { dim: { K: 1 }, factor: 1, prefixable: true },
  "€": { dim: { "€": 1 }, factor: 1, prefixable: true },
  W: { dim: { W: 1 }, factor: 1, prefixable: true },
  min: { dim: { s: 1 }, factor: 60, prefixable: false },
  h: { dim: { s: 1 }, factor: 3600, prefixable: false },
  dia: { dim: { s: 1 }, factor: 86400, prefixable: false },
  setmana: { dim: { s: 1 }, factor: 7 * 86400, prefixable: false },
  mes: { dim: { s: 1 }, factor: 365 * 86400 / 12, prefixable: false },
  any: { dim: { s: 1 }, factor: 365 * 86400, prefixable: false },
};

const TIME_PLURALS: Record<string, string> = { setmana: "setmanes", dia: "dies", mes: "mesos", any: "anys" };

export type Unit = { prefix: Prefix | null; base: string; power: number };
export type Compound = { num: Unit[]; den: Unit[] };

const PREFIXES_LONGEST_FIRST = [...PREFIXES].sort((a, b) => b.symbol.length - a.symbol.length);

/** Llegeix una unitat simple: "km", "mK", "h", "dm³", "c€", "min". */
export function parseUnit(token: string): Unit {
  let power = 1;
  let t = token;
  if (t.endsWith("²")) power = 2;
  else if (t.endsWith("³")) power = 3;
  if (power > 1) t = t.slice(0, -1);

  if (t in BASES) return { prefix: null, base: t, power };
  for (const prefix of PREFIXES_LONGEST_FIRST) {
    if (!t.startsWith(prefix.symbol)) continue;
    const base = t.slice(prefix.symbol.length);
    if (base in BASES && BASES[base].prefixable) return { prefix, base, power };
  }
  throw new Error(`Unitat desconeguda: ${token}`);
}

/** Llegeix una unitat composta: "km/h", "mm·cg/s", "m³", "c€/kW". */
export function parseCompound(text: string): Compound {
  const [num, den] = text.split("/");
  const units = (s?: string) => (s ? s.split("·").map(parseUnit) : []);
  return { num: units(num), den: units(den) };
}

export function unitText(u: Unit): string {
  return (u.prefix?.symbol ?? "") + u.base + (u.power > 1 ? superscript(String(u.power)) : "");
}

export function compoundText(c: Compound): string {
  const num = c.num.map(unitText).join("·");
  return c.den.length ? `${num}/${c.den.map(unitText).join("·")}` : num;
}

/** Arrodoneix a 12 xifres significatives per treure l'error de la coma flotant. */
function clean(x: number): number {
  return Number(x.toPrecision(12));
}

export function unitFactor(u: Unit): number {
  const exp = u.prefix?.exp ?? 0;
  return clean(Math.pow(Math.pow(10, exp) * BASES[u.base].factor, u.power));
}

export function compoundFactor(c: Compound): number {
  let f = 1;
  for (const u of c.num) f *= unitFactor(u);
  for (const u of c.den) f /= unitFactor(u);
  return clean(f);
}

function unitDimension(units: Unit[], sign: number, dims: Record<string, number>) {
  for (const u of units) {
    for (const [k, v] of Object.entries(BASES[u.base].dim)) dims[k] = (dims[k] ?? 0) + sign * v * u.power;
  }
}

/** Dimensió d'una unitat composta, com a text comparable ("m1 s-1" per a km/h). */
export function dimensionKey(c: Compound): string {
  const dims: Record<string, number> = {};
  unitDimension(c.num, 1, dims);
  unitDimension(c.den, -1, dims);
  return Object.entries(dims)
    .filter(([, v]) => v !== 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}${v}`)
    .join(" ");
}

/** Converteix `value` de la unitat `from` a la unitat `to`. */
export function convertValue(value: number, from: string, to: string): number {
  return clean((value * compoundFactor(parseCompound(from))) / compoundFactor(parseCompound(to)));
}

// ───────────────────────── Format i lectura de nombres ─────────────────────────

/**
 * Nombre en català: coma decimal, espai fi cada tres xifres a partir de cinc
 * (30 240) i notació científica si és molt gran o molt petit (1,5·10⁻⁷).
 */
export function formatQuantity(n: number): string {
  const c = clean(n);
  if (c === 0) return "0";
  const abs = Math.abs(c);
  if (abs >= 1e-6 && abs < 1e15) {
    const [int, dec] = String(c).split(".");
    const grouped = int.replace(/^(-?)(\d{5,})$/, (_, sign: string, digits: string) =>
      sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, " "),
    );
    return dec ? `${grouped},${dec}` : grouped;
  }
  const [mantissa, exp] = c.toExponential().split("e");
  return `${mantissa.replace(".", ",")}·10${superscript(String(Number(exp)))}`;
}

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
  "⁻": "-", "⁺": "+", "−": "-",
};

/**
 * Nombre escrit per l'alumne: coma o punt decimal, espais com a separador de
 * milers i notació científica (1,5e-3 · 1,5·10^-3 · 1,5·10⁻³). Null si no és vàlid.
 */
export function parseNumber(input: string): number | null {
  const s = input.replace(/[\s  ]/g, "");
  const m = s.match(/^(\d+(?:[.,]\d+)?|[.,]\d+)(?:(?:[eE]|[·x×*]10\^?)([-−+]?\d+|[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/);
  if (!m) return null;
  const mantissa = Number(m[1].replace(",", "."));
  if (m[2] === undefined) return mantissa;
  const exp = Number(m[2].split("").map((c) => SUPERSCRIPT_DIGITS[c] ?? c).join(""));
  return mantissa * Math.pow(10, exp);
}

function isCloseRelative(given: number, expected: number): boolean {
  return Math.abs(given - expected) <= 1e-6 * Math.abs(expected);
}

/** "3 setmanes", "1 dia", "72 km/h": quantitat amb la unitat, amb plural per als noms de temps. */
export function quantityText(value: number, unit: string): string {
  const c = parseCompound(unit);
  const single = c.num.length === 1 && c.den.length === 0 ? c.num[0] : null;
  const plural = single && !single.prefix && single.power === 1 && value !== 1 ? TIME_PLURALS[single.base] : undefined;
  return `${formatQuantity(value)} ${plural ?? unit}`;
}

/** Unitat per mostrar sense quantitat ("min", "m/s"), amb el plural dels temps ("setmanes"). */
export function targetUnitText(unit: string): string {
  return TIME_PLURALS[unit] ?? unit;
}

// ───────────────────────── Apartats ─────────────────────────

export type SectionId = "prefixos" | "temps" | "derivades" | "superior" | "capacitat";

export const UNIT_SECTIONS: { id: SectionId; title: string; short: string }[] = [
  { id: "prefixos", title: "Múltiples i submúltiples", short: "Prefixos" },
  { id: "temps", title: "Conversions de temps", short: "Temps" },
  { id: "derivades", title: "Magnituds derivades", short: "Derivades" },
  { id: "superior", title: "Magnituds d'ordre superior", short: "Ordre superior" },
  { id: "capacitat", title: "Unitats de capacitat", short: "Capacitat" },
];

// ───────────────────────── Exercicis ─────────────────────────

export type ConvertExercise = {
  kind: "convert";
  section: SectionId;
  key: string;
  value: number;
  from: string;
  to: string;
  answer: number;
};

export type PoolExercise = {
  kind: "pool";
  section: "capacitat";
  key: string;
  a: number;
  b: number;
  c: number;
  /** Litres que caben a la piscina. */
  answer: number;
};

export type PrefixExercise = {
  kind: "prefix";
  section: "prefixos";
  key: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  steps: string[];
};

export type UnitExercise = ConvertExercise | PoolExercise | PrefixExercise;

export type UnitAnswers = { value: string; choice: string | null };
export const EMPTY_UNIT_ANSWERS: UnitAnswers = { value: "", choice: null };

/** Unitat en què s'ha de donar la resposta numèrica. */
export function answerUnit(ex: ConvertExercise | PoolExercise): string {
  return ex.kind === "pool" ? "L" : ex.to;
}

/** Quantitats de partida: sobretot enters, però també decimals com als exercicis del llibre. */
function randomValue(): number {
  const r = Math.random();
  if (r < 0.4) return randInt(2, 99);
  if (r < 0.65) return randInt(1, 99) / 10;
  if (r < 0.8) return randInt(1, 99) * 10;
  if (r < 0.9) return randInt(1, 30) * 100;
  return randInt(1, 99) / 100;
}

/** Resultat llegible: positiu, ni gegant ni minúscul, i com a molt 6 xifres significatives. */
function isNice(x: number): boolean {
  return Number.isFinite(x) && x >= 1e-4 && x <= 1e10 && Number(x.toPrecision(6)) === Number(x.toPrecision(12));
}

function tryConvert(section: SectionId, from: string, to: string, value: number): ConvertExercise | null {
  if (from === to) return null;
  const answer = convertValue(value, from, to);
  if (!isNice(answer)) return null;
  return { kind: "convert", section, key: `${from}>${to}:${value}`, value, from, to, answer };
}

// Parelles d'unitats de cada apartat.

const PREFIX_BASES: { base: string; prefixes: string[] }[] = [
  { base: "m", prefixes: ["M", "k", "h", "da", "", "d", "c", "m", "µ", "n"] },
  { base: "g", prefixes: ["k", "h", "da", "", "d", "c", "m", "µ"] },
  { base: "L", prefixes: ["k", "h", "da", "", "d", "c", "m", "µ"] },
  { base: "s", prefixes: ["k", "", "d", "c", "m", "µ"] },
  { base: "K", prefixes: ["", "m", "µ"] },
  { base: "€", prefixes: ["M", "k", "", "c", "m"] },
];

function prefixPair(): [string, string] {
  const { base, prefixes } = pick(PREFIX_BASES);
  const [a, b] = shuffle(prefixes);
  return [a + base, b + base];
}

const TIME_UNITS = ["any", "setmana", "dia", "h", "min", "s"];
const TIME_PAIRS: [string, string][] = [
  ...TIME_UNITS.flatMap((a) => TIME_UNITS.filter((b) => b !== a).map((b): [string, string] => [a, b])),
  ["h", "ks"],
  ["ks", "h"],
  ["min", "ms"],
  ["any", "mes"],
  ["mes", "any"],
];

const DERIVED_PAIRS: [string, string][] = [
  // velocitats (les dues primeres, el doble de vegades)
  ["km/h", "m/s"], ["km/h", "m/s"], ["m/s", "km/h"], ["m/s", "km/h"],
  ["cm/s", "km/h"], ["m/min", "km/h"], ["km/h", "cm/s"], ["mm/s", "m/min"],
  // massa per temps
  ["mg/h", "kg/dia"], ["g/min", "kg/h"], ["kg/dia", "mg/h"], ["mg/s", "g/h"], ["kg/h", "g/min"],
  // volum per temps
  ["cL/s", "m³/h"], ["L/min", "m³/h"], ["mL/s", "L/h"], ["m³/h", "L/s"], ["hm³/s", "m³/s"],
  // preus
  ["€/L", "k€/m³"], ["c€/kW", "€/MW"], ["€/kg", "c€/g"], ["c€/g", "€/kg"], ["k€/m³", "€/L"],
  // productes de magnituds
  ["mm·cg/s", "µm·g/h"], ["cm·g/s", "m·kg/h"],
  // densitats
  ["g/cm³", "kg/m³"], ["kg/m³", "g/cm³"],
];

const POWER_PREFIXES = ["k", "h", "da", "", "d", "c", "m"];

function higherOrderPair(): [string, string] {
  const [a, b] = shuffle(POWER_PREFIXES);
  const power = pick(["²", "³"]);
  return [`${a}m${power}`, `${b}m${power}`];
}

const CAPACITY_PAIRS: [string, string][] = [
  ["L", "cm³"], ["cm³", "L"], ["m³", "L"], ["L", "m³"], ["dm³", "L"], ["L", "dm³"],
  ["cm³", "mL"], ["mL", "cm³"], ["m³", "kL"], ["kL", "m³"], ["hL", "dm³"], ["cL", "cm³"],
  ["dL", "cm³"], ["mL", "dm³"], ["dm³", "mL"], ["m³", "dL"], ["mL", "m³"], ["kL", "dm³"],
];

function pairFor(section: SectionId): [string, string] {
  switch (section) {
    case "prefixos":
      return prefixPair();
    case "temps":
      return pick(TIME_PAIRS);
    case "derivades":
      return pick(DERIVED_PAIRS);
    case "superior":
      return higherOrderPair();
    case "capacitat":
      return pick(CAPACITY_PAIRS);
  }
}

function makePrefixQuestion(): PrefixExercise {
  const p = pick(PREFIXES);
  const asFactor = Math.random() < 0.5;
  const others = shuffle(PREFIXES.filter((q) => q.symbol !== p.symbol)).slice(0, 3);
  const choices = shuffle([p, ...others]);
  const steps = [
    `El prefix «${p.name}-» (${p.symbol}) multiplica la unitat per ${powerText(p.exp)}: 1 ${p.symbol}m = ${formatQuantity(Math.pow(10, p.exp))} m.`,
    "Des del quilo, els prefixos pugen de 1000 en 1000: quilo 10³, mega 10⁶, giga 10⁹, tera 10¹². Cap avall passa igual amb exponents negatius: mil·li 10⁻³, micro 10⁻⁶, nano 10⁻⁹, pico 10⁻¹².",
    "Entre la unitat i el quilo (o el mil·li) hi ha deca 10¹, hecto 10² i deci 10⁻¹, centi 10⁻²: aquí cada salt és × 10.",
  ];
  if (asFactor) {
    return {
      kind: "prefix",
      section: "prefixos",
      key: `prefix:${p.symbol}:factor`,
      prompt: `Quin és el factor del prefix «${p.name}-» (${p.symbol})?`,
      options: choices.map((q) => ({ id: q.symbol, label: powerText(q.exp) })),
      correctId: p.symbol,
      steps,
    };
  }
  return {
    kind: "prefix",
    section: "prefixos",
    key: `prefix:${p.symbol}:name`,
    prompt: `Quin prefix representa el factor ${powerText(p.exp)}?`,
    options: choices.map((q) => ({ id: q.symbol, label: `${q.name}- (${q.symbol})` })),
    correctId: p.symbol,
    steps,
  };
}

function makePool(): PoolExercise {
  const a = randInt(2, 12);
  const b = randInt(2, 10);
  const c = randInt(1, 4);
  return { kind: "pool", section: "capacitat", key: `pool:${a}x${b}x${c}`, a, b, c, answer: a * b * c * 1000 };
}

function makeExercise(section: SectionId): UnitExercise {
  if (section === "prefixos" && Math.random() < 0.3) return makePrefixQuestion();
  if (section === "capacitat" && Math.random() < 0.25) return makePool();
  for (let i = 0; i < 1000; i++) {
    const [from, to] = pairFor(section);
    const ex = tryConvert(section, from, to, randomValue());
    if (ex) return ex;
  }
  throw new Error(`No s'ha pogut generar un exercici de ${section}`);
}

/** Exercici aleatori d'un apartat, diferent de l'anterior. */
export function generateUnitExercise(section: SectionId, previous?: UnitExercise): UnitExercise {
  for (let i = 0; i < 1000; i++) {
    const ex = makeExercise(section);
    if (!previous || ex.key !== previous.key) return ex;
  }
  throw new Error(`No s'ha pogut generar un exercici nou de ${section}`);
}

// ───────────────────────── Correcció ─────────────────────────

const fmt = formatQuantity;

/** Factor de conversió d'una unitat a una altra, com al llibre: (1 km / 1000 m). */
function factorText(from: Unit, to: Unit, numerator: boolean): string {
  const powered = from.base === to.base && from.power === to.power && from.power > 1;
  const f1 = powered ? { ...from, power: 1 } : from;
  const t1 = powered ? { ...to, power: 1 } : to;
  const r = unitFactor(f1) / unitFactor(t1);
  const [tf, tt] = [unitText(f1), unitText(t1)];
  let text: string;
  if (numerator) text = r >= 1 ? `${fmt(r)} ${tt} / 1 ${tf}` : `1 ${tt} / ${fmt(1 / r)} ${tf}`;
  else text = r >= 1 ? `1 ${tf} / ${fmt(r)} ${tt}` : `${fmt(1 / r)} ${tf} / 1 ${tt}`;
  return `(${text})${powered ? superscript(String(from.power)) : ""}`;
}

/** Equivalència entre dues unitats, amb la unitat gran a l'esquerra. */
function relationText(from: Unit, to: Unit): string {
  const full = (a: Unit, b: Unit) => {
    const r = unitFactor(a) / unitFactor(b);
    return r >= 1 ? `1 ${unitText(a)} = ${fmt(r)} ${unitText(b)}` : `1 ${unitText(b)} = ${fmt(1 / r)} ${unitText(a)}`;
  };
  const powered = from.base === to.base && from.power === to.power && from.power > 1;
  if (!powered) return `${full(from, to)}.`;
  const f1 = { ...from, power: 1 };
  const t1 = { ...to, power: 1 };
  const r1 = unitFactor(f1) / unitFactor(t1);
  const big = r1 >= 1 ? r1 : 1 / r1;
  const kind = from.power === 2 ? "al quadrat" : "al cub";
  return `${full(f1, t1)}. Com que la unitat és ${kind}, el factor també: ${fmt(big)}${superscript(String(from.power))} = ${fmt(Math.pow(big, from.power))}, és a dir, ${full(from, to)}.`;
}

function convertSteps(ex: ConvertExercise): string[] {
  const from = parseCompound(ex.from);
  const to = parseCompound(ex.to);
  const quantity = quantityText(ex.value, ex.from);
  const changes: { from: Unit; to: Unit; numerator: boolean }[] = [];
  from.num.forEach((u, i) => {
    if (unitText(u) !== unitText(to.num[i])) changes.push({ from: u, to: to.num[i], numerator: true });
  });
  from.den.forEach((u, i) => {
    if (unitText(u) !== unitText(to.den[i])) changes.push({ from: u, to: to.den[i], numerator: false });
  });

  const factors = changes.map((c) => factorText(c.from, c.to, c.numerator));
  let operation = fmt(ex.value);
  for (const c of changes) {
    const r = unitFactor(c.from) / unitFactor(c.to);
    // Multiplicar pel factor equival a multiplicar o dividir pel nombre que hi surt.
    const multiply = c.numerator ? r >= 1 : r < 1;
    operation += `${multiply ? " ·" : " ÷"} ${fmt(r >= 1 ? r : 1 / r)}`;
  }

  const steps = [
    `Volem passar ${quantity} a ${targetUnitText(ex.to)}. Cal un factor de conversió per cada unitat que canvia: ${changes
      .map((c) => `${unitText(c.from)} → ${unitText(c.to)}`)
      .join(", ")}.`,
    ...changes.map((c) => relationText(c.from, c.to)),
    `Ho escrivim amb factors (al denominador, la unitat de partida; al numerador, la d'arribada): ${fmt(ex.value)} ${ex.from} · ${factors.join(" · ")}.`,
  ];
  steps.push(`Operem: ${operation} = ${fmt(ex.answer)}.`);
  steps.push(`Resultat: ${quantity} = ${fmt(ex.answer)} ${ex.to}.`);
  return steps;
}

function poolSteps(ex: PoolExercise): string[] {
  const volume = ex.a * ex.b * ex.c;
  return [
    `Volum de la piscina: ${ex.a} m · ${ex.b} m · ${ex.c} m = ${fmt(volume)} m³.`,
    "Un litre és un dm³ (1 dm³ = 1 L) i 1 m³ = 1000 dm³, per tant 1 m³ = 1000 L (també 1 m³ = 1 kL).",
    `${fmt(volume)} m³ · (1000 L / 1 m³) = ${fmt(ex.answer)} L.`,
  ];
}

export function correctUnitExercise(ex: UnitExercise, answers: UnitAnswers): Correction {
  if (ex.kind === "prefix") {
    const label = (id: string | null) => ex.options.find((o) => o.id === id)?.label ?? "—";
    return makeCorrection(
      [field("Resposta", label(ex.correctId), label(answers.choice), answers.choice === ex.correctId)],
      ex.steps,
    );
  }
  const given = parseNumber(answers.value);
  const ok = given !== null && isCloseRelative(given, ex.answer);
  const unit = answerUnit(ex);
  return makeCorrection(
    [field("Resultat", `${fmt(ex.answer)} ${unit}`, answers.value.trim() && `${answers.value.trim()} ${unit}`, ok)],
    ex.kind === "pool" ? poolSteps(ex) : convertSteps(ex),
  );
}
