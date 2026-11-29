export type ModuleGroup = "recorda" | "teoria" | "practica" | "examen";

export type StudyModule = {
  id: string;
  /** Pot acabar en #apartat per obrir directament un apartat de la pàgina. */
  href: string;
  title: string;
  description: string;
  available: boolean;
  /** Gran apartat de la pàgina d'inici on es mostra. */
  group: ModuleGroup;
};

/**
 * Grans apartats de la pàgina d'inici:
 * - recorda: coses que sempre s'han de tenir presents (mètode, problemes, gràfics).
 * - teoria: el que s'ha de saber i recordar (noms, dibuixos, definicions, normes).
 * - practica: el que a l'examen surt com a problema o exercici de càlcul.
 * - examen: l'examen simulat, fora de la pràctica.
 */
export const GROUPS: { id: ModuleGroup; title: string; description: string }[] = [
  { id: "recorda", title: "Recorda!", description: "Tres coses que has de tenir sempre presents, siguin del tema que siguin." },
  { id: "teoria", title: "Teoria", description: "El que cal saber i recordar: noms, dibuixos, definicions i normes." },
  { id: "practica", title: "Pràctica", description: "Problemes i exercicis de càlcul: aquí s'aprèn operant pas a pas." },
  { id: "examen", title: "Examen", description: "Posa't a prova amb tot el temari, com el dia de l'examen." },
];

export const MODULES: StudyModule[] = [
  // Recorda!
  {
    id: "metode",
    href: "/recorda#metode",
    title: "El mètode científic",
    description: "Els passos per estudiar un fenomen: de la pregunta a les conclusions.",
    available: true,
    group: "recorda",
  },
  {
    id: "problema",
    href: "/recorda#problema",
    title: "Com fer un problema",
    description: "Dades, fórmula, resolució i resposta: l'ordre que et dona la nota.",
    available: true,
    group: "recorda",
  },
  {
    id: "grafic",
    href: "/recorda#grafic",
    title: "Com fer un gràfic",
    description: "Títol, eixos, escala, tipus de gràfic i línia de tendència.",
    available: true,
    group: "recorda",
  },

  // Teoria
  {
    id: "pictogrames",
    href: "/pictogrames",
    title: "Pictogrames de seguretat",
    description: "Reconeix els 9 pictogrames, el seu significat i la precaució que demanen.",
    available: true,
    group: "teoria",
  },
  {
    id: "material",
    href: "/material",
    title: "Material de laboratori",
    description: "Reconeix els instruments pel dibuix i digues per a què serveixen.",
    available: true,
    group: "teoria",
  },
  {
    id: "formulacio",
    href: "/formulacio",
    title: "Formulació inorgànica",
    description: "Òxids, hidrurs i sals binàries: de nom a fórmula i de fórmula a nom.",
    available: true,
    group: "teoria",
  },
  {
    id: "models",
    href: "/models",
    title: "Models atòmics",
    description: "Nom, ordre i característiques dels models de Dalton a Schrödinger.",
    available: true,
    group: "teoria",
  },
  {
    id: "taula",
    href: "/taula",
    title: "Taula periòdica",
    description: "Explora els elements i posa't a prova.",
    available: true,
    group: "teoria",
  },
  {
    id: "dissolucions",
    href: "/dissolucions#dissolucions",
    title: "Les dissolucions",
    description: "Solut, dissolvent, solubilitat i dissolució diluïda, concentrada o saturada.",
    available: true,
    group: "teoria",
  },

  // Pràctica
  {
    id: "ions",
    href: "/ions",
    title: "Ions: anions i cations",
    description: "Calcula protons i electrons i digues si és anió o catió.",
    available: true,
    group: "practica",
  },
  {
    id: "isotops",
    href: "/isotops",
    title: "Isòtops",
    description: "A partir de ᴬ_Z X, troba protons, neutrons i electrons.",
    available: true,
    group: "practica",
  },
  {
    id: "massa",
    href: "/massa",
    title: "Massa atòmica i molecular",
    description: "Mitjana ponderada d'isòtops i massa de molècules.",
    available: true,
    group: "practica",
  },
  {
    id: "configuracio",
    href: "/configuracio",
    title: "Configuració electrònica",
    description: "Escriu la configuració per capes i subnivells.",
    available: true,
    group: "practica",
  },
  {
    id: "dissolucions-practica",
    href: "/dissolucions#dissolucions",
    title: "Les dissolucions",
    description: "Classifica dissolucions i troba el solut i el dissolvent.",
    available: true,
    group: "practica",
  },
  {
    id: "unitats",
    href: "/unitats",
    title: "Conversió d'unitats",
    description: "Prefixos, factors de conversió, temps, magnituds derivades, m², m³ i litres.",
    available: true,
    group: "practica",
  },
  {
    id: "concentracio",
    href: "/dissolucions#concentracio",
    title: "La concentració",
    description: "Problemes de concentració en %m, %V i g/L.",
    available: true,
    group: "practica",
  },
  {
    id: "examen",
    href: "/examen",
    title: "Examen simulat",
    description: "20 preguntes barrejades de tots els temes, amb cronòmetre de 60 minuts i nota final.",
    available: true,
    group: "examen",
  },
];
