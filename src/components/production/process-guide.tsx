"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSync } from "@/components/providers/sync-provider";
import { useProduction } from "@/lib/client/use-production";
import { PRIORITY_RANK } from "@/lib/domain/labels";
import type { SyncPayload } from "@/lib/domain/views";
import { guideOrder, nextStep, orderSteps } from "@/lib/domain/process";
import { Cota } from "@/components/ui/cota";
import { cn, linkButton } from "@/components/ui/primitives";

/**
 * «Tu siguiente paso»: el recorrido del trabajo que sigue (recibida → en máquina → terminada →
 * entregada → factura) y un solo botón para lo que toca. No reemplaza al panel «Sigue con»:
 * lo resume en cinco pasos para quien no quiere pensar en qué botón sigue.
 */
export function ProcessGuide() {
  const { data } = useSync();
  // Si la persona tiene un puesto con tareas abiertas, su siguiente paso es SU tarea (no el de la orden).
  const personal = nextTaskFor(data);
  if (personal) return <PersonalStep task={personal.task} remaining={personal.remaining} />;
  return <OrderGuide />;
}

/** La tarea que sigue en el puesto de la persona: misma prioridad que el panel de operarios. */
function nextTaskFor(data: SyncPayload) {
  if (!data.me.positionId) return null;
  const open = data.tasks
    .filter((t) => t.positionId === data.me.positionId && t.status !== "completada")
    .sort((a, b) => {
      const blocked = Number(a.status === "bloqueada") - Number(b.status === "bloqueada");
      if (blocked) return blocked;
      const pr = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (pr) return pr;
      return (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999");
    });
  const task = open.find((t) => t.status !== "bloqueada") ?? open[0];
  return task ? { task, remaining: open.length } : null;
}

type PersonalTask = NonNullable<ReturnType<typeof nextTaskFor>>["task"];

function PersonalStep({ task, remaining }: { task: PersonalTask; remaining: number }) {
  const blocked = task.status === "bloqueada";
  return (
    <section className="card flex flex-col gap-4 p-5" aria-labelledby="siguiente-paso-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="siguiente-paso-title" className=" text-lg font-semibold text-ink">
          Tu siguiente paso
        </h2>
        <span className="tabular text-sm text-muted">{remaining === 1 ? "1 tarea abierta" : `${remaining} tareas abiertas`}</span>
      </div>
      <p className="-mt-2 min-w-0 truncate text-sm text-muted">
        <span className="tabular font-mono font-semibold text-ink">{task.folio}</span> · {task.title}
      </p>
      <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 text-sm text-ink-soft">
          <strong className="text-ink">{blocked ? "Bloqueada." : task.status === "en_proceso" ? "En curso." : "Pendiente."}</strong>{" "}
          {blocked ? task.blockedReason || "Resuelve el bloqueo para seguir." : task.description || "Abre la tarea para ver el detalle."}
          {task.quantity ? ` · ${task.quantityDone} de ${task.quantity} piezas` : ""}
        </p>
        <Link
          href="/tareas"
          className={linkButton("primary")}
        >
          Abrir mi tarea <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function OrderGuide() {
  const prod = useProduction();
  const order = guideOrder(prod.orders, prod.next?.orderId ?? null);
  if (!order) return null;
  const steps = orderSteps(order);
  const next = order.status === "garantia" ? null : nextStep(steps);
  const warranty = order.status === "garantia";
  if (!next && !warranty) return null;
  const doneCount = steps.filter((s) => s.done).length;
  const href = `/admin/ordenes?o=${order.id}`;
  return (
    <section className="card flex flex-col gap-4 p-5" aria-labelledby="siguiente-paso-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="siguiente-paso-title" className=" text-lg font-semibold text-ink">
          Tu siguiente paso
        </h2>
        <span className="tabular text-sm text-muted">
          {warranty ? "Garantía abierta" : `${doneCount} de ${steps.length}`}
        </span>
      </div>
      <p className="-mt-2 min-w-0 truncate text-sm text-muted">
        <span className="tabular font-mono font-semibold text-ink">{order.folio}</span> · {order.title} · {order.clientName}
      </p>
      {!warranty && (
        <div className="flex flex-col gap-2">
        <Cota steps={steps.map((s) => ({ key: s.key, state: s.done ? "hecho" : s.key === next?.key ? "actual" : "pendiente" }))} />
        <ol className="grid grid-cols-5" aria-label="Pasos del trabajo">
          {steps.map((s) => {
            const current = next !== null && s.key === next.key;
            return (
              <li key={s.key} className="min-w-0 pr-0.5">
                <span className={cn("block text-[11px] leading-tight min-[420px]:text-xs sm:text-[13px]", current ? "font-semibold text-ink" : s.done ? "text-ink-soft" : "text-faint")}>
                  {s.label}
                  <span className="sr-only">{s.done ? " (hecho)" : current ? " (siguiente)" : ""}</span>
                </span>
              </li>
            );
          })}
        </ol>
        </div>
      )}
      <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 text-sm text-ink-soft">
          {warranty ? (
            <>
              <strong className="text-ink">Garantía.</strong> Hay un reclamo abierto: resuélvelo y vuelve a entregar.
            </>
          ) : (
            <>
              <strong className="text-ink">{next!.label}.</strong> {next!.hint}
            </>
          )}
        </p>
        <Link
          href={href}
          className={linkButton("primary")}
        >
          {warranty ? "Ver la orden" : next!.cta} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
