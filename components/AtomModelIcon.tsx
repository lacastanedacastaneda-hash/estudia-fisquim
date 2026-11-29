// Dibuixos dels cinc models atòmics en SVG. El traç segueix el color del text.

const POS = "#e5484d"; // positiu (nucli, càrrega positiva)
const NEG = "#2f6fed"; // negatiu (electrons)
const S = { fill: "none", stroke: "currentColor", strokeWidth: 2 } as const;

function Electron({ x, y, r = 4.5 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={NEG} />
      <line x1={x - r * 0.55} y1={y} x2={x + r * 0.55} y2={y} stroke="#fff" strokeWidth="1.3" />
    </g>
  );
}

function Nucleus({ r = 6 }: { r?: number }) {
  return (
    <g>
      <circle cx="50" cy="50" r={r} fill={POS} />
      <path d={`M50 ${50 - r * 0.5} V${50 + r * 0.5} M${50 - r * 0.5} 50 H${50 + r * 0.5}`} stroke="#fff" strokeWidth="1.4" />
    </g>
  );
}

/** Punt d'una circumferència (angle en graus, 0 = dreta). */
const onCircle = (r: number, deg: number): [number, number] => [
  50 + r * Math.cos((deg * Math.PI) / 180),
  50 + r * Math.sin((deg * Math.PI) / 180),
];

function Model({ id }: { id: string }) {
  switch (id) {
    case "dalton":
      return (
        <>
          <circle cx="50" cy="50" r="38" {...S} strokeWidth="3" fill="#a1a1aa" fillOpacity="0.45" />
          <path d="M28 34 Q36 24 48 22" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" strokeOpacity="0.8" />
        </>
      );
    case "thomson": {
      const electrons: [number, number][] = [
        [34, 36],
        [58, 28],
        [70, 48],
        [60, 68],
        [36, 66],
        [28, 50],
        [48, 50],
        [50, 76],
      ];
      return (
        <>
          <circle cx="50" cy="50" r="40" {...S} strokeWidth="3" fill={POS} fillOpacity="0.22" />
          {electrons.map(([x, y]) => (
            <Electron key={`${x}-${y}`} x={x} y={y} />
          ))}
        </>
      );
    }
    case "rutherford": {
      const orbits = [0, 60, 120];
      const electrons: [number, number][] = [
        [88, 50],
        [31, 17.1],
        [31, 82.9],
      ];
      return (
        <>
          {orbits.map((a) => (
            <ellipse key={a} cx="50" cy="50" rx="38" ry="14" transform={`rotate(${a} 50 50)`} {...S} strokeOpacity="0.7" />
          ))}
          <Nucleus r={5} />
          {electrons.map(([x, y]) => (
            <Electron key={`${x}-${y}`} x={x} y={y} r={4} />
          ))}
        </>
      );
    }
    case "bohr": {
      const radii = [16, 29, 42];
      const placed: [number, number][] = [
        onCircle(16, -30),
        onCircle(16, 150),
        onCircle(29, 20),
        onCircle(29, 140),
        onCircle(29, 260),
        onCircle(42, 70),
        onCircle(42, 200),
      ];
      return (
        <>
          {radii.map((r) => (
            <circle key={r} cx="50" cy="50" r={r} {...S} />
          ))}
          <Nucleus r={6} />
          {placed.map(([x, y]) => (
            <Electron key={`${x}-${y}`} x={x} y={y} r={4} />
          ))}
        </>
      );
    }
    case "schrodinger": {
      const dots: [number, number][] = [
        [38, 40], [60, 36], [66, 54], [44, 62], [54, 46], [30, 56], [58, 70], [42, 28],
        [72, 42], [26, 44], [50, 80], [66, 66], [34, 70], [52, 22], [76, 58], [22, 58],
      ];
      return (
        <>
          <circle cx="50" cy="50" r="42" fill={NEG} fillOpacity="0.1" />
          <circle cx="50" cy="50" r="32" fill={NEG} fillOpacity="0.14" />
          <circle cx="50" cy="50" r="20" fill={NEG} fillOpacity="0.2" />
          {dots.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill={NEG} />
          ))}
          <Nucleus r={5} />
        </>
      );
    }
    default:
      return null;
  }
}

export default function AtomModelIcon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label="Dibuix d'un model atòmic" className={className}>
      <Model id={id} />
    </svg>
  );
}
