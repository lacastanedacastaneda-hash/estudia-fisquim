import { shuffle } from "./choice";
import { field, makeCorrection, type Correction } from "./exercise";
import { pick, randInt } from "./random";
import { formatQuantity, parseNumber } from "./units";

// Lògica del mòdul de dissolucions i concentració: classificació qualitativa
// (dissolvent, solut, diluïda, concentrada, saturada) i càlculs de concentració
// (% en massa, % en volum i g/L).

export type SolutionSectionId = "dissolucions" | "concentracio";

export const SOLUTION_SECTIONS: { id: SolutionSectionId; title: string; short: string }[] = [
  { id: "dissolucions", title: "Les dissolucions", short: "Dissolucions" },
  { id: "concentracio", title: "La concentració", short: "Concentració" },
];

export type ChoiceQuestion = {
  kind: "choice";
  section: "dissolucions";
  key: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  steps: string[];
};

export type CalcQuestion = {
  kind: "calc";
  section: "concentracio";
  key: string;
  prompt: string;
  /** Unitat de la resposta: "%", "g", "mL", "L" o "g/L". */
  unit: string;
  answer: number;
  steps: string[];
};

export type SolutionExercise = ChoiceQuestion | CalcQuestion;

export type SolutionAnswers = { value: string; choice: string | null };
export const EMPTY_SOLUTION_ANSWERS: SolutionAnswers = { value: "", choice: null };

const fmt = formatQuantity;

/** "sal" → "de sal", "alcohol" → "d'alcohol". */
export function de(name: string): string {
  return /^[aeiouàèéíòóúïü]/i.test(name) ? `d'${name}` : `de ${name}`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ───────────────────────── Part qualitativa ─────────────────────────

const CLASSES = [
  { id: "diluida", label: "Diluïda" },
  { id: "concentrada", label: "Concentrada" },
  { id: "saturada", label: "Saturada" },
];

function makeClassify(): ChoiceQuestion {
  const s = pick([20, 25, 30, 40, 50, 60, 80, 100, 120, 200]);
  const cls = pick(CLASSES.map((c) => c.id));
  let y: number;
  if (cls === "diluida") y = randInt(1, Math.floor(s * 0.4));
  else if (cls === "concentrada") y = randInt(Math.ceil(s * 0.75), s - 1);
  else y = Math.random() < 0.7 ? s : s + randInt(1, Math.ceil(s * 0.5));

  const steps = [`Comparem ${y} g/L amb la solubilitat, que és el màxim que es pot dissoldre: ${s} g/L.`];
  if (cls === "diluida") {
    steps.push(`${y} g/L és molt menys que ${s} g/L (només el ${Math.round((y / s) * 100)} % del màxim): hi ha poc solut. La dissolució és diluïda.`);
  } else if (cls === "concentrada") {
    steps.push(`${y} g/L és molt a prop de ${s} g/L (el ${Math.round((y / s) * 100)} % del màxim), però encara en cabria una mica més. La dissolució és concentrada.`);
  } else if (y === s) {
    steps.push(`${y} g/L coincideix amb el màxim que es pot dissoldre. No en cap més: la dissolució és saturada.`);
  } else {
    steps.push(
      `Només se'n poden dissoldre ${s} g/L. Els altres ${y - s} g/L no es dissolen i es queden al fons del recipient. La dissolució és saturada.`,
    );
  }
  return {
    kind: "choice",
    section: "dissolucions",
    key: `classify:${s}:${y}`,
    prompt: `La solubilitat d'una sal en aigua és de ${s} g/L a una certa temperatura. Classifica la dissolució de ${y} g/L a la mateixa temperatura:`,
    options: CLASSES,
    correctId: cls,
    steps,
  };
}

type Component = { art: string; name: string };

const MIXTURES: { solute: Component; solvent: Component; unit: "g" | "mL" }[] = [
  { solute: { art: "la sal", name: "sal" }, solvent: { art: "l'aigua", name: "aigua" }, unit: "g" },
  { solute: { art: "el sucre", name: "sucre" }, solvent: { art: "l'aigua", name: "aigua" }, unit: "g" },
  { solute: { art: "el sulfat de coure", name: "sulfat de coure" }, solvent: { art: "l'aigua", name: "aigua" }, unit: "g" },
  { solute: { art: "l'alcohol", name: "alcohol" }, solvent: { art: "l'aigua", name: "aigua" }, unit: "mL" },
  { solute: { art: "l'iode", name: "iode" }, solvent: { art: "l'alcohol", name: "alcohol" }, unit: "g" },
  { solute: { art: "el vinagre", name: "vinagre" }, solvent: { art: "l'aigua", name: "aigua" }, unit: "mL" },
];

function makeRole(): ChoiceQuestion {
  const m = pick(MIXTURES);
  const small = randInt(2, 20);
  const big = randInt(5, 40) * 10 + small;
  const role = Math.random() < 0.5 ? "solut" : "dissolvent";
  const soluteFirst = Math.random() < 0.5;
  const parts = soluteFirst
    ? `${small} ${m.unit} ${de(m.solute.name)} i ${big} ${m.unit} ${de(m.solvent.name)}`
    : `${big} ${m.unit} ${de(m.solvent.name)} i ${small} ${m.unit} ${de(m.solute.name)}`;
  const correct = role === "solut" ? m.solute : m.solvent;
  return {
    kind: "choice",
    section: "dissolucions",
    key: `role:${m.solute.name}:${m.solvent.name}:${small}:${big}:${role}`,
    prompt: `Barregem ${parts} i obtenim una dissolució homogènia. Quin és el ${role}?`,
    options: shuffle([
      { id: "solut", label: capitalize(m.solute.art) },
      { id: "dissolvent", label: capitalize(m.solvent.art) },
      { id: "tot", label: "Tota la mescla" },
    ]),
    correctId: role === "solut" ? "solut" : "dissolvent",
    steps: [
      `El component majoritari és ${m.solvent.art} (${big} ${m.unit}) i el minoritari és ${m.solute.art} (${small} ${m.unit}).`,
      `El dissolvent és el component majoritari i el solut és el minoritari: ${capitalize(m.solvent.art)} és el dissolvent i ${m.solute.art} és el solut.`,
      `Així doncs, el ${role} és ${correct.art}.`,
    ],
  };
}

const DEFINITIONS: { term: string; text: string }[] = [
  { term: "Solut", text: "Qualsevol dels components minoritaris d'una mescla." },
  { term: "Dissolvent", text: "El component majoritari d'una mescla homogènia." },
  {
    term: "Solubilitat",
    text: "La quantitat màxima de solut que es pot dissoldre en un volum determinat de dissolució a una temperatura donada.",
  },
  { term: "Dissolució diluïda", text: "Aquella en què la quantitat de solut és petita comparada amb la solubilitat." },
  { term: "Dissolució concentrada", text: "Aquella en què la quantitat de solut és propera a la solubilitat." },
  {
    term: "Dissolució saturada",
    text: "Aquella en què la quantitat de solut afegida és la màxima possible; si en poses més, es queda al fons.",
  },
];

function makeDefinition(): ChoiceQuestion {
  const d = pick(DEFINITIONS);
  const options = shuffle([d, ...shuffle(DEFINITIONS.filter((x) => x.term !== d.term)).slice(0, 3)]);
  return {
    kind: "choice",
    section: "dissolucions",
    key: `def:${d.term}`,
    prompt: `Quin terme correspon a aquesta definició? «${d.text}»`,
    options: options.map((o) => ({ id: o.term, label: o.term })),
    correctId: d.term,
    steps: [`${d.term}: ${d.text.charAt(0).toLowerCase()}${d.text.slice(1)}`],
  };
}

// ───────────────────────── Part quantitativa ─────────────────────────

type PercentKind = "pm" | "pv";
type Unknown = "pct" | "solut" | "total";

const SOLID_SUBSTANCES = ["sal", "sucre", "ibuprofèn", "paracetamol", "sulfat de coure"];
const LIQUIDS = ["suc de taronja", "alcohol", "vinagre", "suc de llimona"];

/** Té com a màxim dos decimals i és positiu: un nombre còmode per a un exercici. */
function isComfortable(x: number): boolean {
  return Number.isFinite(x) && x > 0 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
}

function makePercent(kind: PercentKind): CalcQuestion {
  const mass = kind === "pm";
  const u = mass ? "g" : "mL";
  const sym = mass ? "m" : "V";
  const label = mass ? "%m" : "%V";
  const long = mass ? "percentatge en massa" : "percentatge en volum";
  for (;;) {
    const total = pick(mass ? [50, 80, 100, 120, 150, 200, 250, 400, 500] : [100, 150, 200, 250, 330, 500, 750, 1000]);
    const pct = randInt(mass ? 2 : 5, 40);
    const solut = Number(((total * pct) / 100).toFixed(4));
    if (!isComfortable(solut) || solut >= total) continue;
    const unknown: Unknown = pick(["pct", "pct", "solut", "solut", "total"] as Unknown[]);
    const sub = mass ? pick(SOLID_SUBSTANCES) : pick(LIQUIDS);
    // En alguns problemes es dona la massa del dissolvent i cal sumar-la a la del solut.
    const withSolvent = mass && unknown === "pct" && Math.random() < 0.4;

    const data = {
      pct: [`${sym}(solut) = ${fmt(solut)} ${u}`, `${sym}(dissolució) = ${fmt(total)} ${u}`, `${label} = ?`],
      solut: [`${sym}(solut) = ?`, `${sym}(dissolució) = ${fmt(total)} ${u}`, `${label} = ${pct} %`],
      total: [`${sym}(solut) = ${fmt(solut)} ${u}`, `${sym}(dissolució) = ?`, `${label} = ${pct} %`],
    }[unknown];

    let prompt: string;
    if (mass) {
      prompt = {
        pct: withSolvent
          ? `Dissolem ${fmt(solut)} g ${de(sub)} en ${fmt(total - solut)} g d'aigua. Quin és el percentatge en massa ${de(sub)} de la dissolució?`
          : `Una dissolució té una massa de ${fmt(total)} g i conté ${fmt(solut)} g ${de(sub)}. Quin és el seu percentatge en massa?`,
        solut: `Una dissolució té un ${pct} % en massa ${de(sub)}. Quants grams ${de(sub)} hi ha en ${fmt(total)} g de dissolució?`,
        total: `Una dissolució conté ${fmt(solut)} g ${de(sub)} i té un ${pct} % en massa. Quina és la massa de la dissolució?`,
      }[unknown];
    } else {
      prompt = {
        pct: `Un got de ${fmt(total)} mL de beguda conté ${fmt(solut)} mL ${de(sub)}. Quin és el percentatge en volum ${de(sub)}?`,
        solut: `Una beguda refrescant indica ${pct} % en volum ${de(sub)}. Quin volum ${de(sub)} hi ha en un got de ${fmt(total)} mL?`,
        total: `Una ampolla conté ${fmt(solut)} mL ${de(sub)} i indica ${pct} % en volum. Quin és el volum de l'ampolla?`,
      }[unknown];
    }

    const steps = [`Dades: ${data.join(" · ")}.`];
    if (withSolvent) {
      steps.push(
        `La dissolució és solut + dissolvent: ${sym}(dissolució) = ${fmt(solut)} g + ${fmt(total - solut)} g = ${fmt(total)} g.`,
      );
    }
    steps.push(`Fórmula: ${label} = ${sym}(solut) / ${sym}(dissolució) · 100.`);
    let answer: number;
    let unit: string;
    if (unknown === "pct") {
      answer = pct;
      unit = "%";
      steps.push(`Resolució: ${label} = ${fmt(solut)} ${u} / ${fmt(total)} ${u} · 100 = ${pct} %.`);
      steps.push(`Resposta: el ${long} és del ${pct} %. (No té unitats: els grams o els mL se simplifiquen.)`);
    } else if (unknown === "solut") {
      answer = solut;
      unit = u;
      steps.push(`Aïllem el solut: ${sym}(solut) = ${label} · ${sym}(dissolució) / 100.`);
      steps.push(`Resolució: ${sym}(solut) = ${pct} · ${fmt(total)} ${u} / 100 = ${fmt(solut)} ${u}.`);
      steps.push(`Resposta: en ${fmt(total)} ${u} de dissolució hi ha ${fmt(solut)} ${u} ${de(sub)}.`);
    } else {
      answer = total;
      unit = u;
      steps.push(`Aïllem la dissolució: ${sym}(dissolució) = ${sym}(solut) · 100 / ${label}.`);
      steps.push(`Resolució: ${sym}(dissolució) = ${fmt(solut)} ${u} · 100 / ${pct} = ${fmt(total)} ${u}.`);
      steps.push(`Resposta: la dissolució té ${fmt(total)} ${u}.`);
    }
    return { kind: "calc", section: "concentracio", key: `${kind}:${unknown}:${total}:${pct}:${sub}:${withSolvent}`, prompt, unit, answer, steps };
  }
}

const CONCENTRATIONS = [5, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 80, 100];
const VOLUMES_L = [0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
const CONC_SUBSTANCES = ["sal", "sucre", "sulfat de coure", "bicarbonat"];

function volumeText(litres: number): string {
  return litres < 1 ? `${fmt(litres * 1000)} mL` : `${fmt(litres)} L`;
}

function makeConcentration(): CalcQuestion {
  for (;;) {
    const c = pick(CONCENTRATIONS);
    const v = pick(VOLUMES_L);
    const m = Number((c * v).toFixed(4));
    if (!isComfortable(m)) continue;
    const unknown: Unknown = pick(["pct", "solut", "total"] as Unknown[]); // pct = c, solut = m, total = V
    const sub = pick(CONC_SUBSTANCES);
    const inMl = v < 1;
    const vText = volumeText(v);
    const conversion = inMl ? [`Passem el volum a litres: ${fmt(v * 1000)} mL = ${fmt(v)} L (dividim entre 1000).`] : [];

    let prompt: string;
    let data: string[];
    let answer: number;
    let unit: string;
    const steps: string[] = [];
    if (unknown === "pct") {
      prompt = `Una mostra de ${vText} de dissolució conté ${fmt(m)} g ${de(sub)}. Quina és la concentració en g/L?`;
      data = [`m(solut) = ${fmt(m)} g`, `V(dissolució) = ${vText}`, "c = ?"];
      answer = c;
      unit = "g/L";
      steps.push(`Dades: ${data.join(" · ")}.`, ...conversion, "Fórmula: c = m(solut) / V(dissolució).");
      steps.push(`Resolució: c = ${fmt(m)} g / ${fmt(v)} L = ${fmt(c)} g/L.`);
      steps.push(`Resposta: la concentració és de ${fmt(c)} g/L.`);
    } else if (unknown === "solut") {
      prompt = `La concentració d'una dissolució ${de(sub)} és de ${fmt(c)} g/L. Quants grams ${de(sub)} hi ha en ${vText} de dissolució?`;
      data = ["m(solut) = ?", `V(dissolució) = ${vText}`, `c = ${fmt(c)} g/L`];
      answer = m;
      unit = "g";
      steps.push(`Dades: ${data.join(" · ")}.`, ...conversion, "Fórmula: c = m(solut) / V(dissolució).");
      steps.push("Aïllem el solut: m(solut) = c · V(dissolució).");
      steps.push(`Resolució: m(solut) = ${fmt(c)} g/L · ${fmt(v)} L = ${fmt(m)} g.`);
      steps.push(`Resposta: hi ha ${fmt(m)} g ${de(sub)}.`);
    } else {
      prompt = `Sabent que la concentració d'una dissolució ${de(sub)} és de ${fmt(c)} g/L, determina quin volum de dissolució cal agafar per aconseguir ${fmt(m)} g ${de(sub)}.`;
      data = [`m(solut) = ${fmt(m)} g`, "V(dissolució) = ?", `c = ${fmt(c)} g/L`];
      answer = inMl ? v * 1000 : v;
      unit = inMl ? "mL" : "L";
      steps.push(`Dades: ${data.join(" · ")}.`, "Fórmula: c = m(solut) / V(dissolució).");
      steps.push("Aïllem el volum: V(dissolució) = m(solut) / c.");
      steps.push(`Resolució: V(dissolució) = ${fmt(m)} g / ${fmt(c)} g/L = ${fmt(v)} L${inMl ? ` = ${fmt(v * 1000)} mL` : ""}.`);
      steps.push(`Resposta: cal agafar ${vText}.`);
    }
    return { kind: "calc", section: "concentracio", key: `c:${unknown}:${c}:${v}:${sub}`, prompt, unit, answer: Number(answer.toPrecision(12)), steps };
  }
}

function makeExercise(section: SolutionSectionId): SolutionExercise {
  if (section === "dissolucions") {
    const r = Math.random();
    if (r < 0.5) return makeClassify();
    return r < 0.75 ? makeRole() : makeDefinition();
  }
  const r = Math.random();
  if (r < 0.3) return makePercent("pm");
  return r < 0.55 ? makePercent("pv") : makeConcentration();
}

/** Exercici aleatori d'un apartat, diferent de l'anterior. */
export function generateSolutionExercise(section: SolutionSectionId, previous?: SolutionExercise): SolutionExercise {
  for (let i = 0; i < 1000; i++) {
    const ex = makeExercise(section);
    if (!previous || ex.key !== previous.key) return ex;
  }
  throw new Error(`No s'ha pogut generar un exercici nou de ${section}`);
}

export function correctSolutionExercise(ex: SolutionExercise, answers: SolutionAnswers): Correction {
  if (ex.kind === "choice") {
    const label = (id: string | null) => ex.options.find((o) => o.id === id)?.label ?? "—";
    return makeCorrection(
      [field("Resposta", label(ex.correctId), label(answers.choice), answers.choice === ex.correctId)],
      ex.steps,
    );
  }
  const given = parseNumber(answers.value);
  const ok = given !== null && Math.abs(given - ex.answer) <= 1e-6 * Math.abs(ex.answer);
  const sep = ex.unit === "%" ? " " : " ";
  return makeCorrection(
    [
      field(
        "Resultat",
        `${fmt(ex.answer)}${sep}${ex.unit}`,
        answers.value.trim() && `${answers.value.trim()}${sep}${ex.unit}`,
        ok,
      ),
    ],
    ex.steps,
  );
}
