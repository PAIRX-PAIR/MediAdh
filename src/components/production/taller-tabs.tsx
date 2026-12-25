"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TALLER_SECTIONS } from "@/components/shell/nav";
import { cn } from "@/components/ui/primitives";

/**
 * Las cuatro secciones del Taller (Órdenes de trabajo · Programación · Máquinas · Producción).
 * Solo en el celular y la tableta: en escritorio el menú lateral ya las muestra.
 */
export function TallerTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Secciones del Taller" className="page-tabs lg:hidden">
      <ul className="grid grid-cols-4 gap-1 rounded-xl bg-panel-2 p-1">
        {TALLER_SECTIONS.map((s) => {
          const active = pathname.startsWith(s.href);
          const Icon = s.icon;
          return (
            <li key={s.href} className="min-w-0">
              <Link
                href={s.href}
                aria-label={s.label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-center text-xs font-medium leading-tight transition-colors sm:flex-row sm:gap-2 sm:text-sm",
                  active ? "bg-panel text-ink ring-1 ring-line-strong" : "text-muted hover:text-ink",
                )}
              >
                <Icon className={cn("size-4 shrink-0 sm:size-5", active && "text-accent")} aria-hidden />
                <span className="min-w-0 truncate">
                  <span className="sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
