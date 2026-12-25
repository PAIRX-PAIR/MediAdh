"use client";

import { plural } from "@/lib/domain/plural";
import { AlertOctagon, AlertTriangle, ArrowRight, Calculator, CalendarCheck2, ClipboardPlus, Info, Layers, PackageOpen, Receipt, Scale, Wrench } from "lucide-react";
import Link from "next/link";
import { useSync } from "@/components/providers/sync-provider";
import { ProcessGuide } from "@/components/production/process-guide";
import { PageHeader, SectionTitle, StatTile } from "@/components/ui/kit";
import { Chip, cn, linkButton } from "@/components/ui/primitives";
import { useProduction } from "@/lib/client/use-production";
import { CONTRACT_STATUS_LABEL, formatDate } from "@/lib/domain/labels";
import { isLate } from "@/lib/domain/lifecycle";

export function CommandScreen() {
  const { data } = useSync();
  const prod = useProduction();
  const open = prod.orders.filter((o) => ["recibida", "en_proceso", "garantia"].includes(o.status));
  const dueToday = prod.orders.filter((o) => o.due?.date === data.today && !["entregada", "cerrada", "cancelada"].includes(o.status));
  const late = prod.orders.filter((o) => ["recibida", "en_proceso", "terminada", "garantia"].includes(o.status) && isLate(o, data.settings.timezone, prod.ctx.now));
  const toInvoice = prod.orders.filter((o) => o.invoice.pending);
  const ready = prod.orders.filter((o) => o.status === "terminada");
  const blocked = data.tasks.filter((t) => t.status === "bloqueada");
  const pendingRequests = data.requests.filter((r) => r.status === "pendiente");
  const summary = [
    dueToday.length ? plural(dueToday.length, "entrega para hoy", "entregas para hoy") : "Sin entregas para hoy",
    late.length ? plural(late.length, "vencida", "vencidas") : null,
    blocked.length ? plural(blocked.length, "tarea detenida", "tareas detenidas") : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Hoy, ${formatDate(data.today, { weekday: "long", day: "numeric", month: "long" })}`}
        description={summary}
        actions={
          <>
            <Link href="/admin/cotizador?nueva=1" className={linkButton()}>
              <Calculator className="size-4" aria-hidden /> Cotizar
            </Link>
            <Link href="/admin/programacion#comprometer" className={linkButton()}>
              <Scale className="size-4" aria-hidden /> Programación
            </Link>
            <Link href="/admin/ordenes?nueva=1" className={cn(linkButton("primary"), "max-sm:order-first")}>
              <ClipboardPlus className="size-4" aria-hidden /> Nueva OT
            </Link>
          </>
        }
      />
      <ProcessGuide />

      <div className="grid grid-cols-2 gap-3 [&>a:hover>div]:border-line-strong md:grid-cols-3">
        <Link href="/admin/ordenes">
          <StatTile label="En producción" value={open.length} tone="accent" icon={<Layers />} hint={`${prod.ranking.reduce((s, r) => s + r.remainingHours, 0).toFixed(0)} h pendientes`} />
        </Link>
        <Link href="/admin/ordenes?vista=entregar">
          <StatTile label="Entregas hoy" value={dueToday.length} tone={dueToday.length ? "pending" : "neutral"} icon={<CalendarCheck2 />} hint={plural(ready.length, "lista para entregar", "listas para entregar")} />
        </Link>
        <Link href="/admin/ordenes?vista=vencidas">
          <StatTile label="Vencidas" value={late.length} tone={late.length ? "blocked" : "done"} icon={<AlertTriangle />} hint={late.length ? "Sin entregar a tiempo" : "Todo a tiempo"} />
        </Link>
        <Link href="/admin/ordenes?vista=facturar">
          <StatTile label="Por facturar" value={toInvoice.length} tone={toInvoice.length ? "pending" : "neutral"} icon={<Receipt />} hint="Trabajos entregados" />
        </Link>
        <Link href="/admin/tareas?estado=bloqueada">
          <StatTile label="Detenidas" value={blocked.length} tone={blocked.length ? "blocked" : "neutral"} icon={<Wrench />} hint="Tareas con bloqueo" />
        </Link>
        <Link href="/admin/solicitudes">
          <StatTile label="Material" value={pendingRequests.length} tone={pendingRequests.some((r) => r.urgent) ? "blocked" : pendingRequests.length ? "pending" : "neutral"} icon={<PackageOpen />} hint="Pedidos por atender" />
        </Link>
      </div>

      <div>
        <section className="card flex flex-col gap-3 p-5" aria-labelledby="alertas-title">
          <h2 id="alertas-title" className=" text-lg font-semibold text-ink">
            Alertas
          </h2>
          {data.alerts.length === 0 ? (
            <p className="text-sm text-muted">Sin alertas. Todo en orden.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {data.alerts.map((a) => {
                const Icon = a.level === "critical" ? AlertOctagon : a.level === "warning" ? AlertTriangle : Info;
                return (
                  <li key={a.id}>
                    <Link
                      href={a.link ?? "#"}
                      className={cn(
                        "-mx-2 flex gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-hover",
                      )}
                    >
                      <Icon className={cn("mt-0.5 size-5 shrink-0", a.level === "critical" ? "text-blocked" : a.level === "warning" ? "text-pending" : "text-muted")} aria-hidden />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{a.title}</span>
                        <span className="block text-sm text-muted">{a.body}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="puestos-title">
        <SectionTitle
          action={
            <Link href="/admin/equipo" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
              Equipo <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          <span id="puestos-title">Puestos</span>
        </SectionTitle>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {data.positions.map((p) => {
            const vacant = !p.holder;
            return (
              <li key={p.id} className="min-w-0">
                <Link href={`/admin/equipo?puesto=${p.id}`} className="card flex flex-col gap-1 p-4 transition-colors hover:border-line-strong">
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-semibold text-ink">{p.title}</span>
                    <Chip tone={vacant ? "vacant" : p.status === "por_vencer" ? "pending" : "done"}>{CONTRACT_STATUS_LABEL[p.status]}</Chip>
                  </span>
                  <span className="truncate text-sm text-muted">{p.holder?.name ?? "Sin titular"}</span>
                  <span className="text-xs text-faint">{p.openTasks === 0 ? "Sin tareas abiertas" : plural(p.openTasks, "tarea abierta", "tareas abiertas")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
