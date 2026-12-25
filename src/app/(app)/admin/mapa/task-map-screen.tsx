"use client";

import { Map as MapIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSync } from "@/components/providers/sync-provider";
import { PageHeader, Segmented } from "@/components/ui/kit";
import { cn, EmptyState, Select } from "@/components/ui/primitives";
import { useProduction } from "@/lib/client/use-production";
import { formatDate } from "@/lib/domain/labels";
import { MAP_PRIORITY_LABEL, MAP_STATUS_LABEL, taskMapRows, type MapPriority, type MapStatus } from "@/lib/domain/task-map";

type PriorityFilter = "todas" | MapPriority;
const ALL = "";
const NO_OPERATOR = "__sin_operario";

/** Rojo = urgente, ámbar = alta, gris = programado (con tiempo). Siempre con la palabra al lado. */
const PRIORITY_CELL: Record<MapPriority, string> = {
  urgente: "bg-urgent text-on-alert",
  alta: "bg-pending/10 text-pending",
  programado: "bg-panel-2 text-ink-soft",
};
const PRIORITY_EDGE: Record<MapPriority, string> = {
  urgente: "border-l-urgent",
  alta: "border-l-pending",
  programado: "border-l-line-strong",
};
const PRIORITY_DOT: Record<MapPriority, string> = { urgente: "bg-urgent", alta: "bg-pending", programado: "bg-line-strong" };
const STATUS_CELL: Record<MapStatus, string> = {
  material: "border-blocked bg-blocked text-on-alert",
  bloqueada: "border-blocked/60 bg-blocked/10 text-blocked",
  en_proceso: "border-progress/50 bg-progress/10 text-progress",
  en_cola: "border-line-strong bg-hover text-ink-soft",
};

const shortDate = (d: string | null) => formatDate(d, { day: "numeric", month: "short" });

/**
 * Vista tipo planilla de todo lo que hay en el taller: tarea (paso de cada OT),
 * máquina, prioridad, ingreso, compromiso, estado y operario.
 */
export function TaskMapScreen() {
  const { data } = useSync();
  const prod = useProduction();
  const [priority, setPriority] = useState<PriorityFilter>("todas");
  const [operator, setOperator] = useState(ALL);
  const [machine, setMachine] = useState(ALL);

  const all = useMemo(
    () => taskMapRows(prod.orders, prod.machines, data.positions, data.today, data.settings.timezone),
    [prod.orders, prod.machines, data.positions, data.today, data.settings.timezone],
  );
  const operators = useMemo(() => [...new Set(all.map((r) => r.operator).filter((o): o is string => Boolean(o)))].sort((a, b) => a.localeCompare(b)), [all]);
  const machines = useMemo(() => [...new Set(all.map((r) => r.machine))].sort((a, b) => a.localeCompare(b)), [all]);
  const rows = all.filter(
    (r) =>
      (priority === "todas" || r.priority === priority) &&
      (operator === ALL || (operator === NO_OPERATOR ? r.operator === null : r.operator === operator)) &&
      (machine === ALL || r.machine === machine),
  );
  const count = (p: MapPriority) => all.filter((r) => r.priority === p).length;

  return (
    <>
      <PageHeader
        eyebrow="Producción"
        title="Mapa de tareas"
        description="Cada fila es un trabajo pendiente de una OT: en qué máquina va, quién lo hace y para cuándo. Las más urgentes van arriba."
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end">
        <Segmented<PriorityFilter>
          label="Filtrar por prioridad"
          value={priority}
          onChange={setPriority}
          options={[
            { value: "todas", label: "Todas", count: all.length },
            { value: "urgente", label: "Urgente", count: count("urgente") },
            { value: "alta", label: "Alta", count: count("alta") },
            { value: "programado", label: "Programado", count: count("programado") },
          ]}
        />
        <div className="grid flex-1 grid-cols-2 gap-2 lg:max-w-lg">
          <label className="flex flex-col gap-1 text-xs text-muted">
            Operario
            <Select value={operator} onChange={(e) => setOperator(e.target.value)} className="h-10">
              <option value={ALL}>Todos</option>
              {operators.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
              <option value={NO_OPERATOR}>Sin asignar</option>
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Máquina
            <Select value={machine} onChange={(e) => setMachine(e.target.value)} className="h-10">
              <option value={ALL}>Todas</option>
              {machines.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </label>
        </div>
      </div>

      <ul className="mb-3 flex flex-wrap gap-3 text-xs text-muted" aria-label="Colores de prioridad">
        {(["urgente", "alta", "programado"] as const).map((p) => (
          <li key={p} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-full", PRIORITY_DOT[p])} aria-hidden />
            {MAP_PRIORITY_LABEL[p]}
            {p === "urgente" ? " (o entrega vencida)" : p === "alta" ? " (entrega en 7 días o menos)" : " (con tiempo)"}
          </li>
        ))}
      </ul>

      {rows.length === 0 ? (
        <EmptyState
          icon={<MapIcon />}
          title={all.length === 0 ? "No hay trabajos en producción" : "Nada con estos filtros"}
          body={all.length === 0 ? "Cuando registres órdenes con sus procesos, aparecen aquí." : "Cambia la prioridad, el operario o la máquina."}
        />
      ) : (
        <>
        <ul className="flex flex-col gap-3 md:hidden">
          {rows.map((r) => {
            const late = r.due !== null && r.due < data.today;
            return (
              <li key={r.key}>
                <Link href={`/admin/ordenes?o=${r.orderId}`} className="card flex flex-col gap-1.5 p-4">
                  <span className="flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="font-mono font-semibold text-ink">{r.folio}</span>
                    <span className={cn("rounded-md px-2 py-0.5 font-medium", PRIORITY_CELL[r.priority])}>{MAP_PRIORITY_LABEL[r.priority]}</span>
                    <span className={cn("rounded-md border px-2 py-0.5 font-medium", STATUS_CELL[r.status])}>{MAP_STATUS_LABEL[r.status]}</span>
                  </span>
                  <span className="font-semibold text-ink">{r.title}</span>
                  <span className="text-sm text-muted">
                    {r.machine} · {r.operator ?? "Sin operario"}
                  </span>
                  <span className={cn("text-sm", late ? "font-semibold text-urgent" : "text-ink-soft")}>
                    {r.due ? `${late ? "Venció el" : "Para el"} ${shortDate(r.due)}` : "Sin fecha"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="card hidden overflow-x-auto p-0 md:block">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">Mapa de tareas del taller</caption>
            <thead>
              <tr className="border-b border-line-strong bg-panel-2 text-left text-xs text-ink-soft">
                <th scope="col" className="w-12 px-3 py-2.5 text-center">
                  #
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Tarea
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Máquina
                </th>
                <th scope="col" className="px-3 py-2.5 text-center">
                  Prioridad
                </th>
                <th scope="col" className="hidden xl:table-cell px-3 py-2.5">
                  Ingreso
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Compromiso
                </th>
                <th scope="col" className="px-3 py-2.5 text-center">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const late = r.due !== null && r.due < data.today;
                return (
                  <tr key={r.key} className="border-b border-line/70 last:border-b-0 hover:bg-hover">
                    <td className="tabular px-3 py-2 text-center text-muted">{i + 1}</td>
                    <td className={cn("border-l-4 px-3 py-2", PRIORITY_EDGE[r.priority])}>
                      <Link href={`/admin/ordenes?o=${r.orderId}`} className="group block min-w-0">
                        <span className="font-semibold text-ink group-hover:text-accent">
                          <span className="font-mono text-xs text-ink">{r.folio}</span> · {r.title}
                        </span>
                        {(r.detail || r.clientName) && (
                          <span className="line-clamp-2 text-xs text-muted">{[r.detail, r.clientName].filter(Boolean).join(" · ")}</span>
                        )}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-ink-soft">
                      {r.machine}
                      <span className="block text-[13px] text-muted">{r.operator ?? "Sin asignar"}</span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={cn("inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-semibold", PRIORITY_CELL[r.priority])}>
                        {MAP_PRIORITY_LABEL[r.priority]}
                      </span>
                    </td>
                    <td className="tabular hidden whitespace-nowrap px-3 py-2 text-ink-soft xl:table-cell">{shortDate(r.received)}</td>
                    <td className={cn("tabular whitespace-nowrap px-3 py-2", late ? "font-semibold text-urgent" : "text-ink-soft")}>
                      {shortDate(r.due)}
                      {late && <span className="sr-only"> (vencida)</span>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={cn("inline-block whitespace-nowrap rounded-md border px-2 py-0.5 text-[13px] font-semibold", STATUS_CELL[r.status])}>{MAP_STATUS_LABEL[r.status]}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
