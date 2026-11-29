export type StudyModule = {
  id: string;
  href: string;
  title: string;
  description: string;
  available: boolean;
};

export const MODULES: StudyModule[] = [
  {
    id: "pictogrames",
    href: "/pictogrames",
    title: "Pictogrames de seguretat",
    description: "Reconeix els 9 pictogrames, el seu significat i la precaució que demanen.",
    available: true,
  },
  {
    id: "material",
    href: "/material",
    title: "Material de laboratori",
    description: "Reconeix els instruments pel dibuix i digues per a què serveixen.",
    available: true,
  },
  {
    id: "formulacio",
    href: "/formulacio",
    title: "Formulació inorgànica",
    description: "Òxids, hidrurs i sals binàries: de nom a fórmula i de fórmula a nom.",
    available: true,
  },
  {
    id: "models",
    href: "/models",
    title: "Models atòmics",
    description: "Nom, ordre i característiques dels models de Dalton a Schrödinger.",
    available: true,
  },
  {
    id: "taula",
    href: "/taula",
    title: "Taula periòdica",
    description: "Explora els elements i posa't a prova.",
    available: true,
  },
  {
    id: "ions",
    href: "/ions",
    title: "Ions: anions i cations",
    description: "Calcula protons i electrons i digues si és anió o catió.",
    available: true,
  },
  {
    id: "isotops",
    href: "/isotops",
    title: "Isòtops",
    description: "A partir de ᴬ_Z X, troba protons, neutrons i electrons.",
    available: true,
  },
  {
    id: "massa",
    href: "/massa",
    title: "Massa atòmica i molecular",
    description: "Mitjana ponderada d'isòtops i massa de molècules.",
    available: true,
  },
  {
    id: "configuracio",
    href: "/configuracio",
    title: "Configuració electrònica",
    description: "Escriu la configuració per capes i subnivells.",
    available: true,
  },
  {
    id: "unitats",
    href: "/unitats",
    title: "Conversió d'unitats",
    description: "Prefixos, factors de conversió, temps, magnituds derivades, m², m³ i litres.",
    available: true,
  },
  {
    id: "dissolucions",
    href: "/dissolucions",
    title: "Dissolucions i concentració",
    description: "Solut, dissolvent i solubilitat; concentració en %m, %V i g/L.",
    available: true,
  },
  {
    id: "examen",
    href: "/examen",
    title: "Examen simulat",
    description: "20 preguntes barrejades de tots els temes, amb cronòmetre de 60 minuts i nota final.",
    available: true,
  },
];
