import {
  buildOptions,
  correctChoiceExercise,
  generateDifferent,
  pickKind,
  type ChoiceAnswers,
  type ChoiceExercise,
} from "./choice";
import type { Correction } from "./exercise";
import { pick } from "./random";

// Material de laboratori: dades i generador d'exercicis.
// Els 29 instruments i els seus noms són els de la pàgina «Material de laboratori»
// del llibre de text, en el mateix ordre. Els usos estan redactats a partir del
// coneixement habitual de laboratori: cal comparar-los amb els apunts de classe.

export type LabItem = {
  id: string;
  name: string;
  /** Per a què serveix (completa la frase «Serveix per...»). */
  use: string;
  /** Pregunta tipus «quin material utilitzes per...?»: la tasca concreta. */
  task: string;
};

export const LAB_ITEMS: LabItem[] = [
  {
    id: "vas",
    name: "Vas de precipitats",
    use: "dissoldre, barrejar i escalfar líquids; només dona el volum de manera aproximada",
    task: "dissoldre sal en aigua i escalfar la barreja sense necessitar un volum exacte",
  },
  {
    id: "vidre",
    name: "Vidre de rellotge",
    use: "pesar petites quantitats de sòlid o tapar un vas",
    task: "pesar una petita quantitat de sòlid sobre una peça còncava de vidre",
  },
  {
    id: "espatules",
    name: "Espàtules",
    use: "agafar i passar petites quantitats de substàncies sòlides",
    task: "agafar una mica de sòlid d'un pot per posar-lo sobre la balança",
  },
  {
    id: "pinca",
    name: "Pinça",
    use: "subjectar els recipients (tubs, matrassos, buretes) al suport",
    task: "fixar una bureta o un matràs al suport perquè no es mogui",
  },
  {
    id: "flasco",
    name: "Flascó rentador",
    use: "ruixar aigua destil·lada amb un raig fi per rentar el material o enrasar",
    task: "rentar el material amb un raig fi d'aigua destil·lada",
  },
  {
    id: "capsula",
    name: "Càpsula de porcellana",
    use: "evaporar líquids i escalfar sòlids a temperatures altes",
    task: "evaporar un líquid fins que només quedi el sòlid, sobre una font de calor",
  },
  {
    id: "tripode",
    name: "Trípode",
    use: "aguantar la reixeta i el recipient per sobre de la flama",
    task: "aguantar la reixeta i el recipient per sobre de la flama",
  },
  {
    id: "embut",
    name: "Embut",
    use: "passar un líquid d'un recipient a un altre o filtrar amb paper de filtre",
    task: "filtrar una barreja de sòlid i líquid amb paper de filtre",
  },
  {
    id: "morter",
    name: "Morter",
    use: "triturar i polvoritzar sòlids",
    task: "triturar un sòlid fins que quedi en pols",
  },
  {
    id: "proveta",
    name: "Proveta",
    use: "mesurar el volum d'un líquid",
    task: "mesurar el volum d'un líquid (per exemple, 50 mL d'aigua)",
  },
  {
    id: "reixeta",
    name: "Reixeta",
    use: "repartir la calor de la flama quan s'escalfa un recipient",
    task: "repartir la calor perquè el recipient no s'escalfi només per un punt",
  },
  {
    id: "suport",
    name: "Suport",
    use: "aguantar el material (pinces, anelles, buretes) en un muntatge vertical",
    task: "muntar una estructura vertical per aguantar una bureta amb pinces",
  },
  {
    id: "gradeta",
    name: "Gradeta",
    use: "tenir els tubs d'assaig drets i ordenats",
    task: "tenir diversos tubs d'assaig drets i ordenats",
  },
  {
    id: "comptagotes",
    name: "Comptagotes",
    use: "afegir un líquid gota a gota",
    task: "afegir unes gotes d'un indicador a una dissolució",
  },
  {
    id: "pipeta",
    name: "Pipeta",
    use: "agafar un volum petit i exacte de líquid per passar-lo a un altre recipient",
    task: "agafar 10 mL exactes d'un líquid per passar-los a un altre recipient",
  },
  {
    id: "pinces-gresol",
    name: "Pinces de gresol",
    use: "agafar objectes calents, com les càpsules o els gresols",
    task: "agafar una càpsula calenta sense cremar-se",
  },
  {
    id: "termometre",
    name: "Termòmetre",
    use: "mesurar la temperatura",
    task: "mesurar la temperatura d'una substància",
  },
  {
    id: "escombreta",
    name: "Escombreta",
    use: "netejar l'interior de tubs i recipients",
    task: "netejar l'interior d'un tub d'assaig",
  },
  {
    id: "bunsen",
    name: "Encenedor Bunsen",
    use: "escalfar substàncies amb una flama regulable",
    task: "obtenir una flama regulable per escalfar",
  },
  {
    id: "cristallitzador",
    name: "Cristal·litzador",
    use: "deixar evaporar lentament una dissolució per obtenir cristalls",
    task: "deixar evaporar lentament una dissolució per obtenir-ne cristalls",
  },
  {
    id: "tub",
    name: "Tub d'assaig",
    use: "fer reaccions amb quantitats molt petites de substàncies",
    task: "fer una reacció amb molt poca quantitat de substància",
  },
  {
    id: "decantacio",
    name: "Embut de decantació",
    use: "separar líquids que no es barregen (decantació)",
    task: "separar dos líquids que no es barregen, com l'aigua i l'oli",
  },
  {
    id: "refrigerant",
    name: "Refrigerant",
    use: "condensar els vapors en una destil·lació",
    task: "refredar els vapors d'una destil·lació fins que tornin a ser líquid",
  },
  {
    id: "vareta",
    name: "Vareta",
    use: "remenar les dissolucions",
    task: "remenar una dissolució perquè es dissolgui bé",
  },
  {
    id: "erlenmeyer",
    name: "Matràs d'Erlenmeyer",
    use: "barrejar i fer reaccions agitant el líquid, perquè el coll estret evita que s'escampi",
    task: "agitar una barreja sense que es vessi (cos cònic i coll estret)",
  },
  {
    id: "rodo",
    name: "Matràs rodó",
    use: "escalfar líquids a poc a poc en un recipient de fons rodó",
    task: "escalfar un líquid a poc a poc dins un recipient de fons rodó",
  },
  {
    id: "destillacio",
    name: "Matràs de destil·lació",
    use: "destil·lar líquids (té un tub lateral per on surt el vapor)",
    task: "destil·lar un líquid (té un tub lateral per on surt el vapor)",
  },
  {
    id: "aforat",
    name: "Matràs aforat",
    use: "preparar dissolucions amb un volum exacte (té una marca d'enrasament al coll)",
    task: "preparar exactament 250 mL de dissolució (té una marca d'enrasament al coll)",
  },
  {
    id: "bureta",
    name: "Bureta",
    use: "deixar caure un líquid gota a gota i mesurar-ne el volum gastat (valoracions)",
    task: "afegir un reactiu gota a gota i llegir el volum gastat en una valoració",
  },
];

export const EMPTY_LAB_ANSWERS: ChoiceAnswers = { choice: null };

const KINDS = ["name", "use", "task", "image"] as const;

function summary(item: LabItem): string[] {
  return [`«${item.name}»: serveix per ${item.use}.`];
}

export function generateLabExercise(previous?: ChoiceExercise): ChoiceExercise {
  return generateDifferent(() => {
    const item = pick(LAB_ITEMS);
    const kind = pickKind(KINDS);
    const base = { kind: "choice" as const, correctId: item.id, key: `${kind}:${item.id}`, steps: summary(item) };

    switch (kind) {
      case "name":
        return {
          ...base,
          prompt: "Com es diu aquest material de laboratori?",
          visual: item.id,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
      case "use":
        return {
          ...base,
          prompt: "Per a què serveix aquest material?",
          visual: item.id,
          options: buildOptions(item, LAB_ITEMS, (x) => x.use),
        };
      case "task":
        return {
          ...base,
          prompt: `Quin material utilitzaries per ${item.task}?`,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
      case "image":
        return {
          ...base,
          prompt: `Quin d'aquests dibuixos representa «${item.name}»?`,
          imageOptions: true,
          options: buildOptions(item, LAB_ITEMS, (x) => x.name),
        };
    }
  }, previous);
}

export function correctLabExercise(ex: ChoiceExercise, answers: ChoiceAnswers): Correction {
  return correctChoiceExercise(ex, answers);
}
