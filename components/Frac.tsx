import type { ReactNode } from "react";
import { formulaBox } from "./Explanation";

/** Fracció apilada, com al llibre. */
export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-current px-1">{n}</span>
      <span className="px-1">{d}</span>
    </span>
  );
}

/** Operació en una línia que es parteix en pantalles estretes. */
export function Chain({ children }: { children: ReactNode }) {
  return <div className={`${formulaBox} flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px]`}>{children}</div>;
}
