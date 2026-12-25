"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/components/ui/primitives";

export interface StoryStep {
  id: string;
  kicker: string;
  station: string;
  title: string;
  body: string;
}

/**
 * El recorrido del trabajo en seis momentos. La cámara 3D va a una estación en cada uno y la cota del
 * costado mide por dónde vas.
 */
export function StoryScroll({ steps }: { steps: StoryStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  const [current, setCurrent] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setCurrent(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)))));

  return (
    <section className="relative" aria-labelledby="flujo-title">
      <h2 id="flujo-title" className="sr-only">
        Flujo de trabajo: del cliente a la factura
      </h2>
      {/* La capa mide lo mismo que la sección: la cota acompaña el recorrido y se queda aquí al terminar. */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block" aria-hidden>
      <div className="sticky top-0 h-svh">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-end px-6">
          <div className="card flex h-[56vh] items-stretch gap-3 p-4">
            <div className="flex flex-col text-right">
              {steps.map((s, i) => (
                <span key={s.id} className={cn("flex flex-1 items-center justify-end text-[13px] transition-colors duration-200", i === current ? "font-semibold text-ink" : "text-muted")}>
                  {s.station}
                </span>
              ))}
            </div>
            <div className="relative flex w-3 flex-col border-b border-line-strong">
              {steps.map((s) => (
                <span key={s.id} className="flex-1 border-t border-line-strong" />
              ))}
              <span className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
              <motion.span className="absolute inset-y-0 left-1/2 -ml-px w-0.5 origin-top bg-accent" style={{ scaleY: useTransform(scrollYProgress, [0, 1], [0, 1]) }} />
            </div>
          </div>
        </div>
      </div>
      </div>

      <ol ref={ref} className="relative">
        {steps.map((s) => (
          <li key={s.id} id={s.id} className="flex min-h-svh items-end px-4 pb-16 sm:items-center sm:px-6 sm:pb-0">
            <div className="mx-auto w-full max-w-7xl">
              <div className="card max-w-md p-6 sm:p-8">
                <p className="eyebrow mb-2">{s.kicker}</p>
                <h3 className="text-balance text-2xl font-medium leading-tight text-ink sm:text-[28px]">{s.title}</h3>
                <p className="mt-3 text-pretty text-ink-soft">{s.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
