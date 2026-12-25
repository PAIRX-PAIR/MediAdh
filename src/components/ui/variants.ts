// Sin «use client»: la portada se arma en el servidor y también usa estos botones.
import clsx from "clsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";

export const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-press",
  secondary: "border border-line-strong bg-panel text-ink hover:bg-hover",
  ghost: "text-ink-soft hover:bg-hover hover:text-ink",
  danger: "bg-urgent text-on-alert hover:opacity-90",
  success: "bg-done text-on-alert hover:opacity-90",
};

/** Un enlace que se ve y se toca como un botón mediano. */
export const linkButton = (variant: "primary" | "secondary" | "ghost" = "secondary") =>
  clsx("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors duration-150", VARIANTS[variant]);
