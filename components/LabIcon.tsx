// Material de laboratori dibuixat en SVG. El traç segueix el color del text
// (currentColor) i els líquids són blaus perquè es vegin en mode fosc.

const LIQUID = "#5aa9e6";
const S = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Drawing({ id }: { id: string }) {
  switch (id) {
    case "proveta":
      return (
        <>
          <rect x="41" y="50" width="18" height="34" fill={LIQUID} />
          <path d="M39 12 H61 M41 12 V84 M59 12 V84" {...S} />
          <path d="M41 84 H59" {...S} />
          <rect x="30" y="84" width="40" height="7" rx="3" {...S} />
          <path d="M41 24 H49 M41 32 H46 M41 40 H49 M41 48 H46 M41 56 H49 M41 64 H46 M41 72 H49" {...S} strokeWidth="2" />
        </>
      );
    case "got":
      return (
        <>
          <path d="M27 52 H73 V80 Q73 86 67 86 H33 Q27 86 27 80 Z" fill={LIQUID} />
          <path d="M23 16 L27 20 V80 Q27 86 33 86 H67 Q73 86 73 80 V20 L77 16" {...S} />
          <path d="M73 34 H65 M73 48 H67 M73 62 H65" {...S} strokeWidth="2" />
        </>
      );
    case "erlenmeyer":
      return (
        <>
          <path d="M32 66 H68 L77 80 Q79 86 73 86 H27 Q21 86 23 80 Z" fill={LIQUID} />
          <path d="M41 14 H59 M44 14 V38 L22 80 Q19 86 26 86 H74 Q81 86 78 80 L56 38 V14" {...S} />
          <path d="M33 62 H67" {...S} strokeWidth="2" strokeDasharray="2 4" />
        </>
      );
    case "embut":
      return (
        <>
          <path d="M26 24 H74 L54 52 H46 Z" fill={LIQUID} fillOpacity="0.5" />
          <path d="M20 22 H80 L54 56 V86 H46 V56 Z" {...S} />
          <path d="M46 70 H54" {...S} strokeWidth="2" />
        </>
      );
    case "pipeta":
      return (
        <>
          <ellipse cx="50" cy="50" rx="8" ry="11" fill={LIQUID} />
          <path d="M47 8 V34 C37 38 37 62 47 66 V90 L50 96 L53 90 V66 C63 62 63 38 53 34 V8" {...S} />
          <path d="M44 20 H56" {...S} strokeWidth="2" />
          <rect x="48.3" y="66" width="3.4" height="22" fill={LIQUID} />
        </>
      );
    case "bureta":
      return (
        <>
          <rect x="45" y="32" width="10" height="42" fill={LIQUID} />
          <path d="M44 6 V74 M56 6 V74" {...S} />
          <path d="M44 14 H50 M44 22 H48 M44 30 H50 M44 38 H48 M44 46 H50 M44 54 H48 M44 62 H50" {...S} strokeWidth="2" />
          <rect x="36" y="74" width="28" height="7" rx="2" {...S} />
          <path d="M64 77.5 H76" {...S} />
          <path d="M47 81 V90 L50 96 L53 90 V81" {...S} />
        </>
      );
    case "tub":
      return (
        <>
          <path d="M41 52 H59 V76 Q59 88 50 88 Q41 88 41 76 Z" fill={LIQUID} />
          <path d="M37 12 H63 M40 12 V76 Q40 90 50 90 Q60 90 60 76 V12" {...S} />
        </>
      );
    case "bunsen":
      return (
        <>
          <path d="M50 8 C56 20 62 26 60 36 C59 42 55 44 50 44 C45 44 41 41 41 36 C41 31 45 29 46 23 C48 27 49 28 52 29 C53 22 50 16 50 8 Z" fill="#f97316" />
          <path d="M50 24 C53 30 56 33 55 38 C54 41 52 42 50 42 C48 42 46 40 46 38 C46 35 49 33 50 24 Z" fill="#fde047" />
          <rect x="45" y="44" width="10" height="36" {...S} />
          <rect x="42" y="58" width="16" height="9" rx="2" {...S} />
          <path d="M28 88 H72" {...S} />
          <path d="M34 88 Q34 80 44 80 H56 Q66 80 66 88" {...S} />
          <path d="M66 86 H78" {...S} />
        </>
      );
    case "balanca":
      return (
        <>
          <rect x="43" y="26" width="14" height="14" rx="2" fill={LIQUID} fillOpacity="0.5" stroke="currentColor" strokeWidth="3" />
          <path d="M20 42 H80" {...S} strokeWidth="4" />
          <rect x="16" y="48" width="68" height="34" rx="6" {...S} />
          <rect x="56" y="58" width="22" height="12" rx="2" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
          <circle cx="28" cy="64" r="4" {...S} strokeWidth="2" />
        </>
      );
    case "vidre":
      return (
        <>
          <path d="M40 64 Q50 52 60 64 Z" fill="#d6d3d1" stroke="currentColor" strokeWidth="2" />
          <path d="M12 54 H88 Q84 88 50 88 Q16 88 12 54 Z" {...S} />
          <path d="M24 58 Q30 70 40 74" {...S} strokeWidth="2" strokeOpacity="0.5" />
        </>
      );
    case "morter":
      return (
        <>
          <path d="M18 48 H82 Q82 84 50 86 Q18 84 18 48 Z" fill="#d6d3d1" fillOpacity="0.5" />
          <path d="M14 48 H86 Q86 86 50 88 Q14 86 14 48 Z" {...S} />
          <rect x="36" y="88" width="28" height="6" rx="2" {...S} />
          <path d="M72 10 L52 58" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          <circle cx="51" cy="60" r="6" fill="currentColor" />
        </>
      );
    case "aforat":
      return (
        <>
          <path d="M26 66 A24 24 0 0 0 74 66 Z" fill={LIQUID} />
          <path d="M44 8 V42 A24 24 0 1 0 56 42 V8" {...S} />
          <path d="M42 22 H58" {...S} />
          <path d="M42 8 H58" {...S} />
        </>
      );
    default:
      return null;
  }
}

export default function LabIcon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label="Material de laboratori" className={className}>
      <Drawing id={id} />
    </svg>
  );
}
