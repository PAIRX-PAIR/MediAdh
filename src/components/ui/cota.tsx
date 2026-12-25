import { cn } from "./primitives";

export type CotaState = "hecho" | "actual" | "pendiente" | "detenido";

const LINE: Record<CotaState, string> = {
  hecho: "border-t-2 border-ink",
  actual: "border-t-2 border-accent",
  detenido: "border-t-2 border-blocked",
  pendiente: "border-t border-dashed border-line-strong",
};

/**
 * La cota del plano: una línea entre marcas, un tramo por paso. Continua donde ya se trabajó, azul en
 * el paso de ahora y punteada en lo que falta. Es solo dibujo: quien la usa escribe al lado qué dice.
 */
export function Cota({ steps, className }: { steps: { key: string; state: CotaState }[]; className?: string }) {
  return (
    <div className={cn("flex h-3 border-r border-line-strong", className)} aria-hidden>
      {steps.map((s) => (
        <span key={s.key} className="flex flex-1 items-center border-l border-line-strong">
          <span className={cn("w-full", LINE[s.state])} />
        </span>
      ))}
    </div>
  );
}
