// Pictogrames de seguretat dibuixats en SVG (versions simplificades del GHS).

const INK = "#111111";
const RED = "#d9181d";

/** Punts d'una estrella de n puntes. */
function star(cx: number, cy: number, outer: number, inner: number, points: number): string {
  const out: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    out.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return out.join(" ");
}

const FLAME = "M50 20 C57 33 69 42 66 58 C64 69 57 75 50 75 C42 75 34 69 34 59 C34 51 40 47 43 39 C46 45 48 47 52 49 C54 39 50 31 50 20 Z";

function Symbol({ id }: { id: string }) {
  switch (id) {
    case "explosiu":
      return (
        <>
          <polygon points={star(50, 54, 30, 14, 9)} fill={INK} />
          <circle cx="50" cy="54" r="7" fill="#fff" />
        </>
      );
    case "inflamable":
      return (
        <>
          <path d={FLAME} fill={INK} transform="translate(0 -4)" />
          <line x1="36" y1="82" x2="64" y2="82" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "comburent":
      return (
        <>
          <path d={FLAME} fill={INK} transform="translate(20 8) scale(0.6)" />
          <circle cx="50" cy="68" r="11" fill="none" stroke={INK} strokeWidth="6" />
        </>
      );
    case "gas":
      return (
        <g transform="rotate(-65 50 52)">
          <rect x="36" y="38" width="28" height="42" rx="11" fill={INK} />
          <rect x="45" y="29" width="10" height="12" fill={INK} />
          <rect x="41" y="24" width="18" height="6" rx="2" fill={INK} />
          <line x1="36" y1="56" x2="64" y2="56" stroke="#fff" strokeWidth="2.5" />
        </g>
      );
    case "corrosiu":
      return (
        <>
          {/* Tubs d'assaig inclinats */}
          <g transform="translate(6 14) rotate(-135 33 25)">
            <rect x="28" y="12" width="10" height="26" rx="5" fill="none" stroke={INK} strokeWidth="3" />
            <path d="M29.5 28 H36.5 V33 A3.5 3.5 0 0 1 29.5 33 Z" fill={INK} />
          </g>
          <g transform="translate(-5 14) rotate(135 66 25)">
            <rect x="61" y="12" width="10" height="26" rx="5" fill="none" stroke={INK} strokeWidth="3" />
            <path d="M62.5 28 H69.5 V33 A3.5 3.5 0 0 1 62.5 33 Z" fill={INK} />
          </g>
          {/* Gotes */}
          <circle cx="32" cy="57" r="2.4" fill={INK} />
          <circle cx="33" cy="63.5" r="2.4" fill={INK} />
          <circle cx="68" cy="57" r="2.4" fill={INK} />
          <circle cx="67" cy="63.5" r="2.4" fill={INK} />
          {/* Barra de metall (corroïda) i mà */}
          <path d="M30 70 H49 V79 H30 Z" fill={INK} />
          <path d="M36 70 L39.5 74.5 L43 70 Z" fill="#fff" />
          <path d="M53 80 V72 H55.5 V68 H58 V72 H60 V67 H62.5 V72 H64.5 V68 H67 V72 H69 V78 C69 79.5 68 80 66.5 80 Z" fill={INK} />
        </>
      );
    case "toxic":
      return (
        <>
          <line x1="28" y1="58" x2="72" y2="80" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <line x1="72" y1="58" x2="28" y2="80" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="40" r="16" fill={INK} />
          <rect x="42" y="50" width="16" height="12" rx="3" fill={INK} />
          <circle cx="44" cy="40" r="4.5" fill="#fff" />
          <circle cx="56" cy="40" r="4.5" fill="#fff" />
          <path d="M50 46 L47.5 51 H52.5 Z" fill="#fff" />
          <line x1="46" y1="56" x2="46" y2="61" stroke="#fff" strokeWidth="1.6" />
          <line x1="50" y1="56" x2="50" y2="61" stroke="#fff" strokeWidth="1.6" />
          <line x1="54" y1="56" x2="54" y2="61" stroke="#fff" strokeWidth="1.6" />
        </>
      );
    case "irritant":
      return (
        <>
          <path d="M44 24 H56 L54 58 H46 Z" fill={INK} />
          <circle cx="50" cy="70" r="6" fill={INK} />
        </>
      );
    case "cancerigen":
      return (
        <>
          <circle cx="50" cy="28" r="9" fill={INK} />
          <path d="M33 80 V52 C33 43 40 39 50 39 C60 39 67 43 67 52 V80 Z" fill={INK} />
          <polygon points={star(50, 58, 10, 4.5, 5)} fill="#fff" />
        </>
      );
    case "medi":
      return (
        <>
          <line x1="14" y1="80" x2="86" y2="80" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Arbre mort */}
          <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M30 80 V38" />
            <path d="M30 56 L20 46" />
            <path d="M30 50 L40 40" />
            <path d="M30 66 L39 58" />
            <path d="M30 44 L26 36" />
          </g>
          {/* Peix */}
          <ellipse cx="64" cy="64" rx="12" ry="6.5" fill={INK} />
          <polygon points="75,64 85,57 85,71" fill={INK} />
          <circle cx="58" cy="62.5" r="1.7" fill="#fff" />
        </>
      );
    default:
      return null;
  }
}

export default function PictogramIcon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label="Pictograma de seguretat" className={className}>
      <polygon points="50,4 96,50 50,96 4,50" fill="#ffffff" stroke={RED} strokeWidth="7" strokeLinejoin="miter" />
      <Symbol id={id} />
    </svg>
  );
}
