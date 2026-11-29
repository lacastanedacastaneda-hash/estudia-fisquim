// Material de laboratori dibuixat en SVG (els 29 instruments del llibre). El traç
// segueix el color del text (currentColor) i els líquids són blaus perquè es vegin
// en mode fosc.

const LIQUID = "#5aa9e6";
const RED = "#dc2626";
const S = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const THIN = { ...S, strokeWidth: 2 } as const;

function Drawing({ id }: { id: string }) {
  switch (id) {
    case "vas":
      return (
        <>
          <path d="M27 52 H73 V80 Q73 86 67 86 H33 Q27 86 27 80 Z" fill={LIQUID} />
          <path d="M23 16 L27 20 V80 Q27 86 33 86 H67 Q73 86 73 80 V20 L77 16" {...S} />
          <path d="M73 34 H65 M73 48 H67 M73 62 H65" {...THIN} />
        </>
      );
    case "vidre":
      return (
        <>
          <path d="M40 64 Q50 52 60 64 Z" fill="#d6d3d1" stroke="currentColor" strokeWidth="2" />
          <path d="M12 54 H88 Q84 88 50 88 Q16 88 12 54 Z" {...S} />
          <path d="M24 58 Q30 70 40 74" {...THIN} strokeOpacity="0.5" />
        </>
      );
    case "espatules":
      return (
        <>
          {/* Espàtula plana */}
          <g transform="rotate(-28 50 36)">
            <rect x="12" y="32" width="30" height="9" rx="4" fill="#b45309" />
            <rect x="42" y="33.5" width="46" height="6" rx="1.5" fill="#cbd5e1" stroke="currentColor" strokeWidth="2" />
          </g>
          {/* Espàtula de cullereta */}
          <g transform="rotate(-12 50 74)">
            <line x1="14" y1="74" x2="68" y2="74" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="76" cy="74" rx="10" ry="6" fill="#cbd5e1" stroke="currentColor" strokeWidth="2.5" />
          </g>
        </>
      );
    case "pinca":
      return (
        <>
          <path d="M16 32 C32 32 42 40 50 48 L80 64" {...S} strokeWidth="4" />
          <path d="M16 70 C32 70 42 60 50 52 L80 38" {...S} strokeWidth="4" />
          <path d="M14 28 L24 34 M14 74 L24 68" stroke={RED} strokeWidth="7" strokeLinecap="round" />
          <circle cx="50" cy="50" r="5" fill="currentColor" />
          <path d="M76 36 L92 30 L90 42 L82 46 Z" fill="#2563eb" />
          <path d="M80 64 L92 66 L90 78 L80 72 Z" fill="#2563eb" />
        </>
      );
    case "flasco":
      return (
        <>
          <rect x="30" y="38" width="34" height="50" rx="9" fill={LIQUID} fillOpacity="0.45" />
          <rect x="30" y="38" width="34" height="50" rx="9" {...S} />
          <rect x="38" y="28" width="18" height="11" rx="2" fill={RED} />
          <path d="M47 28 V16 Q47 10 55 10 H72 L80 16" {...THIN} />
          <path d="M34 62 H60" {...THIN} strokeDasharray="2 4" />
        </>
      );
    case "capsula":
      return (
        <>
          <path d="M16 50 H84 Q84 80 50 82 Q16 80 16 50 Z" fill="#e2e8f0" fillOpacity="0.6" />
          <path d="M16 50 H84 Q84 80 50 82 Q16 80 16 50 Z" {...S} />
          <path d="M16 50 L8 46" {...S} />
          <path d="M42 84 H58" {...S} />
        </>
      );
    case "tripode":
      return (
        <>
          <ellipse cx="50" cy="28" rx="34" ry="9" {...S} strokeWidth="4" />
          <path d="M22 33 L16 88 M78 33 L84 88 M50 37 V90" {...S} strokeWidth="4" />
          <path d="M14 88 H20 M80 88 H86 M46 90 H54" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "embut":
      return (
        <>
          <path d="M26 24 H74 L54 52 H46 Z" fill={LIQUID} fillOpacity="0.5" />
          <path d="M20 22 H80 L54 56 V86 H46 V56 Z" {...S} />
          <path d="M46 70 H54" {...THIN} />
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
    case "proveta":
      return (
        <>
          <rect x="41" y="50" width="18" height="34" fill={LIQUID} />
          <path d="M39 12 H61 M41 12 V84 M59 12 V84" {...S} />
          <path d="M41 84 H59" {...S} />
          <rect x="30" y="84" width="40" height="7" rx="3" {...S} />
          <path d="M41 24 H49 M41 32 H46 M41 40 H49 M41 48 H46 M41 56 H49 M41 64 H46 M41 72 H49" {...THIN} />
        </>
      );
    case "reixeta": {
      const lines: string[] = [];
      for (let i = 1; i < 8; i++) {
        const t = i / 8;
        lines.push(`M${(14 + 20 * t).toFixed(1)} ${(70 - 40 * t).toFixed(1)} L${(72 + 20 * t).toFixed(1)} ${(70 - 40 * t).toFixed(1)}`);
        lines.push(`M${(14 + 58 * t).toFixed(1)} 70 L${(34 + 58 * t).toFixed(1)} 30`);
      }
      return (
        <>
          <polygon points="14,70 34,30 92,30 72,70" fill="#94a3b8" fillOpacity="0.25" />
          <path d={lines.join(" ")} {...S} strokeWidth="1.3" />
          <polygon points="14,70 34,30 92,30 72,70" {...S} strokeWidth="2.5" />
        </>
      );
    }
    case "suport":
      return (
        <>
          <rect x="14" y="84" width="72" height="8" rx="1" fill="currentColor" />
          <line x1="32" y1="8" x2="32" y2="84" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="27" y="34" width="10" height="10" rx="2" fill="currentColor" />
          <line x1="37" y1="39" x2="70" y2="39" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70 39 L84 31 M70 39 L84 47" {...S} strokeWidth="4" />
        </>
      );
    case "gradeta":
      return (
        <>
          {[18, 31, 44, 57, 70].map((x, i) => (
            <g key={x}>
              {i % 2 === 1 && (
                <path d={`M${x} 56 V70 Q${x} 78 ${x + 5} 78 Q${x + 10} 78 ${x + 10} 70 V56 Z`} fill={LIQUID} />
              )}
              <path d={`M${x} 22 V70 Q${x} 78 ${x + 5} 78 Q${x + 10} 78 ${x + 10} 70 V22`} {...S} strokeWidth="2.5" />
            </g>
          ))}
          <rect x="12" y="44" width="76" height="9" rx="2" fill="#94a3b8" fillOpacity="0.6" stroke="currentColor" strokeWidth="2.5" />
          <path d="M16 53 V86 M84 53 V86 M10 86 H24 M76 86 H90" {...S} />
        </>
      );
    case "comptagotes":
      return (
        <>
          <ellipse cx="50" cy="22" rx="10" ry="15" fill="currentColor" />
          <rect x="43" y="35" width="14" height="7" rx="2" fill="currentColor" />
          <path d="M46 42 V76 L50 90 L54 76 V42" {...S} />
          <rect x="47.2" y="58" width="5.6" height="18" fill={LIQUID} />
          <path d="M50 94 C48 97 48 99 50 100 C52 99 52 97 50 94 Z" fill={LIQUID} />
        </>
      );
    case "pipeta":
      return (
        <>
          <rect x="46.5" y="34" width="7" height="46" fill={LIQUID} />
          <path d="M46 6 V80 L50 94 L54 80 V6" {...S} />
          <path d="M46 16 H51 M46 24 H49 M46 32 H51 M46 40 H49 M46 48 H51 M46 56 H49 M46 64 H51 M46 72 H49" {...THIN} />
          <path d="M44 12 H56" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case "pinces-gresol":
      return (
        <>
          <path d="M32 12 L56 52 Q62 66 52 80 L46 86" {...S} strokeWidth="3.5" />
          <path d="M68 12 L44 52 Q38 66 48 80 L54 86" {...S} strokeWidth="3.5" />
          <circle cx="30" cy="10" r="5" {...S} />
          <circle cx="70" cy="10" r="5" {...S} />
          <circle cx="50" cy="44" r="3" fill="currentColor" />
        </>
      );
    case "termometre":
      return (
        <>
          <rect x="46" y="8" width="8" height="70" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="50" cy="84" r="9" fill={RED} stroke="currentColor" strokeWidth="3" />
          <rect x="48.4" y="30" width="3.2" height="52" fill={RED} />
          <path d="M57 18 H63 M57 26 H61 M57 34 H63 M57 42 H61 M57 50 H63 M57 58 H61 M57 66 H63" {...THIN} />
        </>
      );
    case "escombreta":
      return (
        <g transform="rotate(-32 50 50)">
          <line x1="10" y1="50" x2="60" y2="50" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="58" y="40" width="30" height="20" rx="7" fill="currentColor" />
          {[64, 69, 74, 79, 84].map((x) => (
            <line key={x} x1={x} y1="43" x2={x} y2="57" stroke="#fff" strokeWidth="1" strokeOpacity="0.55" />
          ))}
        </g>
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
    case "cristallitzador":
      return (
        <>
          <path d="M19 62 H81 V76 Q81 84 73 84 H27 Q19 84 19 76 Z" fill={LIQUID} />
          <path d="M18 36 V76 Q18 86 28 86 H72 Q82 86 82 76 V36" {...S} />
          <path d="M14 36 H86" {...S} />
          <path d="M18 36 L10 32" {...S} />
          <rect x="36" y="72" width="7" height="7" fill="#fff" stroke="currentColor" strokeWidth="1.5" transform="rotate(15 40 75)" />
          <rect x="52" y="70" width="6" height="6" fill="#fff" stroke="currentColor" strokeWidth="1.5" transform="rotate(-10 55 73)" />
          <rect x="62" y="75" width="6" height="6" fill="#fff" stroke="currentColor" strokeWidth="1.5" transform="rotate(25 65 78)" />
        </>
      );
    case "tub":
      return (
        <>
          <path d="M41 52 H59 V76 Q59 88 50 88 Q41 88 41 76 Z" fill={LIQUID} />
          <path d="M37 12 H63 M40 12 V76 Q40 90 50 90 Q60 90 60 76 V12" {...S} />
        </>
      );
    case "decantacio":
      return (
        <>
          <path d="M33 60 C34 70 42 75 47 77 H53 C58 75 66 70 67 60 Z" fill={LIQUID} />
          <path d="M33 60 C32 52 36 46 42 38 H58 C64 46 68 52 67 60 Z" fill="#fde68a" />
          <rect x="43" y="4" width="14" height="8" rx="2" fill="currentColor" />
          <path d="M46 12 V22 L42 30 C28 46 30 70 44 76 L47 80 H53 L56 76 C70 70 72 46 58 30 L54 22 V12" {...S} />
          <rect x="41" y="82" width="18" height="5" rx="2" {...S} />
          <path d="M59 84.5 H70" stroke={RED} strokeWidth="4" strokeLinecap="round" />
          <path d="M50 87 V96" {...S} />
        </>
      );
    case "refrigerant":
      return (
        <>
          <rect x="38" y="22" width="24" height="56" rx="3" fill={LIQUID} fillOpacity="0.4" />
          <rect x="38" y="22" width="24" height="56" rx="3" {...S} />
          <path d="M38 68 H26 V74 H38 M62 30 H74 V24 H62" {...S} />
          <path d="M46 6 V94 M54 6 V94" {...S} />
        </>
      );
    case "vareta":
      return (
        <>
          <line x1="30" y1="92" x2="70" y2="8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <line x1="31.5" y1="86" x2="64" y2="18" stroke="#fff" strokeWidth="1.2" strokeOpacity="0.5" strokeLinecap="round" />
        </>
      );
    case "erlenmeyer":
      return (
        <>
          <path d="M32 66 H68 L77 80 Q79 86 73 86 H27 Q21 86 23 80 Z" fill={LIQUID} />
          <path d="M41 14 H59 M44 14 V38 L22 80 Q19 86 26 86 H74 Q81 86 78 80 L56 38 V14" {...S} />
          <path d="M33 62 H67" {...THIN} strokeDasharray="2 4" />
        </>
      );
    case "rodo":
      return (
        <>
          <path d="M24 66 A26 26 0 0 0 76 66 Z" fill={LIQUID} />
          <path d="M42 10 V40 A26 26 0 1 0 58 40 V10" {...S} />
          <path d="M38 10 H62" {...S} />
        </>
      );
    case "destillacio":
      return (
        <>
          <path d="M24 68 A26 26 0 0 0 76 68 Z" fill={LIQUID} />
          <path d="M44 10 V42 A26 26 0 1 0 56 42 V10" {...S} />
          <path d="M40 10 H60" {...S} />
          <path d="M56 22 L92 32 M56 30 L92 40 M92 32 V40" {...S} />
        </>
      );
    case "aforat":
      return (
        <>
          <path d="M27 70 H73 C75 74 76 78 74 82 Q72 88 64 88 H36 Q28 88 26 82 C24 78 25 74 27 70 Z" fill={LIQUID} />
          <path d="M46 8 V44 C30 52 22 68 24 80 Q26 88 36 88 H64 Q74 88 76 80 C78 68 70 52 54 44 V8" {...S} />
          <rect x="42" y="3" width="16" height="6" rx="2" fill="currentColor" />
          <path d="M44 24 H56" {...S} />
        </>
      );
    case "bureta":
      return (
        <>
          <rect x="45" y="32" width="10" height="42" fill={LIQUID} />
          <path d="M44 6 V74 M56 6 V74" {...S} />
          <path d="M44 14 H50 M44 22 H48 M44 30 H50 M44 38 H48 M44 46 H50 M44 54 H48 M44 62 H50" {...THIN} />
          <rect x="36" y="74" width="28" height="7" rx="2" {...S} />
          <path d="M64 77.5 H76" {...S} />
          <path d="M47 81 V90 L50 96 L53 90 V81" {...S} />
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
