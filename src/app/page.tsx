import { ArrowRight, Download, LogIn, QrCode, UserPlus } from "lucide-react";
import clsx from "clsx";
import Link from "next/link";
import { Suspense } from "react";
import { AccessDialog } from "@/components/access/access-dialog";
import { HeroStage } from "@/components/landing/hero-stage";
import { Journey } from "@/components/landing/journey";
import { StoryScroll } from "@/components/landing/story";
import { BrandMark } from "@/components/shell/brand-mark";
import { linkButton } from "@/components/ui/variants";
import { DEFAULT_MACHINES } from "@/lib/domain/defaults";
import { PROCESS_LABEL } from "@/lib/domain/labels";
import { resolvePrincipal } from "@/lib/server/auth/principal";
import { buildPublicInfo } from "@/lib/server/services/sync";

export const metadata = { title: { absolute: "Procesos productivos S.M.I." } };
/** Signed APK published by the "APK Android" workflow as the latest GitHub release. */
const APK_URL = process.env.NEXT_PUBLIC_APK_URL?.trim() || "https://github.com/PAIRX-PAIR/MediAdh/releases/latest/download/smi-procesos.apk";

const STEPS = [
  {
    id: "recibe",
    station: "Torno",
    kicker: "Ingreso",
    title: "Cada pieza entra con folio, fotos y estado",
    body: "Al llegar el trabajo se registra el cliente, la cantidad, cómo llegó y las fotos o planos. Nace la orden de trabajo con su número consecutivo.",
  },
  {
    id: "cotiza",
    station: "Engranajes",
    kicker: "Cotización",
    title: "Cotiza con materiales, horas y dificultad",
    body: "Torno, fresadora, cepillo, CNC, prensa, soldadura y banco con su tarifa. La utilidad la pones tú, más IVA. Si el cliente aprueba, se vuelve orden de trabajo.",
  },
  {
    id: "programa",
    station: "CNC¹ Leadwell",
    kicker: "Programación",
    title: "La cola de cada máquina, a la vista",
    body: "Ocupación en verde, ámbar o rojo, fecha libre más cercana y una recomendación explicada de qué trabajo sigue. Antes de prometer, pregunta: ¿me puedo comprometer?",
  },
  {
    id: "produce",
    station: "Soldadura",
    kicker: "Producción",
    title: "Cada operario, su trabajo en el celular",
    body: "Cada operario autoriza su celular una sola vez con un código QR, sin usuario ni contraseña, y ve su cola en orden: qué sigue, cuántas horas y cuándo se entrega. Las tareas llegan al puesto, no a la persona.",
  },
  {
    id: "entrega",
    station: "Planta",
    kicker: "Entrega",
    title: "Recordatorios, garantías y aviso de facturar",
    body: "Avisos 24 horas antes, el mismo día y al vencer. Tres días después de entregar sin reclamos, el servicio se cierra solo y aparece FACTURAR.",
  },
  {
    id: "mide",
    station: "Vista general",
    kicker: "Gestión",
    title: "Mide la gestión de producción",
    body: "Cumplimiento, satisfacción, garantías, devoluciones y uso de cada máquina, mes a mes. Las máquinas nuevas suman desde el día en que se activan.",
  },
] as const;

export default async function Home() {
  const [info, session] = await Promise.all([buildPublicInfo(), resolvePrincipal().catch(() => ({ status: "anonymous" as const }))]);
  const signedIn = session.status === "ok";
  const home = signedIn && session.principal.isAdmin ? "/admin" : "/panel";
  const company = info.legal.companyName || "Servi Mecanizados Industriales S.A.S.";

  return (
    <div className="relative">
      <header className="safe-top fixed inset-x-0 top-0 z-30 border-b border-line bg-page">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Procesos productivos S.M.I., inicio">
            <BrandMark className="size-8" />
            <span className="text-[15px] font-semibold text-ink">
              <span className="max-sm:hidden">Procesos productivos </span>S.M.I.
            </span>
          </Link>
          <nav className="ml-auto" aria-label="Acceso">
            <Link href={signedIn ? home : "/?acceso=1"} scroll={signedIn} className={linkButton("ghost")}>
              {signedIn ? "Mi panel" : "Entrar"}
            </Link>
          </nav>
        </div>
      </header>

      <main id="contenido">
        {/* Texto y botones llegan en el HTML; el torno en 3D se carga después. */}
        <Journey poster={<HeroStage />}>
          <section className="relative flex min-h-svh flex-col justify-end pb-16 pt-28 sm:justify-center sm:pb-24" aria-labelledby="hero-title">
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
              <p className="eyebrow mb-3">{company}</p>
              <h1 id="hero-title" className="max-w-xl text-balance text-[40px] font-medium leading-[1.06] tracking-[-0.02em] text-ink sm:text-6xl">
                Cada pieza, medida del ingreso a la factura
              </h1>
              <p className="mt-5 max-w-md text-pretty text-lg text-ink-soft">
                El coordinador planea, asigna y verifica desde un solo lugar. Cada operario ve su trabajo en el celular.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {signedIn ? (
                  <Link href={home} className={clsx(linkButton("primary"), "h-12 px-5")}>
                    Ir a mi panel <ArrowRight className="size-4" aria-hidden />
                  </Link>
                ) : (
                  <>
                    <Link href="/?acceso=1" scroll={false} className={clsx(linkButton("primary"), "h-12 px-5")}>
                      <LogIn className="size-4" aria-hidden /> Iniciar sesión
                    </Link>
                    <Link href="/operario" className={clsx(linkButton(), "h-12 px-5")}>
                      <QrCode className="size-4" aria-hidden /> Soy operario
                    </Link>
                    {info.registrationOpen && (
                      <Link href="/?acceso=registro" scroll={false} className={clsx(linkButton(), "h-12 px-5")}>
                        <UserPlus className="size-4" aria-hidden /> Crear cuenta
                      </Link>
                    )}
                  </>
                )}
              </div>
              <p className="mt-6 max-w-md text-sm text-muted">
                <a href={APK_URL} className="inline-flex min-h-11 items-center gap-2 font-medium text-ink-soft underline-offset-4 hover:underline sm:min-h-0">
                  <Download className="size-4" aria-hidden /> Descargar para Android
                </a>
                <span className="mt-1 block">En iPhone: ábrela en Safari, toca Compartir y «Agregar a pantalla de inicio».</span>
                {info.demo && <span className="mt-1 block">Demo con datos de ejemplo.</span>}
              </p>
            </div>
          </section>

          <StoryScroll steps={STEPS.map(({ id, kicker, station, title, body }) => ({ id, kicker, station, title, body }))} />
        </Journey>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16 lg:py-24" aria-labelledby="maquinas-title">
          <div>
            <h2 id="maquinas-title" className="text-balance text-3xl font-medium leading-tight text-ink">
              Las máquinas del taller, con su capacidad real
            </h2>
            <p className="mt-3 text-pretty text-ink-soft">
              Una máquina en «próximamente» se ve, pero no recibe trabajo ni cuenta en los indicadores. El día que se activa, empieza a sumar capacidad.
            </p>
          </div>
          <ul className="mt-8 border-t border-line sm:grid sm:grid-cols-2 sm:gap-x-8 lg:mt-0">
            {DEFAULT_MACHINES.map((m) => (
              <li key={m.id} className="flex items-baseline justify-between gap-3 border-b border-line py-3">
                <span className="min-w-0">
                  <span className="font-medium text-ink">{m.name}</span>
                  {PROCESS_LABEL[m.process] !== m.name && <span className="ml-2 text-sm text-muted">{PROCESS_LABEL[m.process]}</span>}
                </span>
                <span className={clsx("shrink-0 text-[13px]", m.state === "inactiva" ? "text-muted" : "text-done")}>{m.state === "inactiva" ? "Próximamente" : "En servicio"}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:pb-24" aria-labelledby="seguridad-title">
          <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl">
              <h2 id="seguridad-title" className="text-xl font-medium text-ink">
                Acceso solo para el equipo, datos protegidos
              </h2>
              <p className="mt-2 text-pretty text-ink-soft">
                Cada cuenta la aprueba el coordinador. Contraseñas cifradas, bloqueo ante intentos repetidos y tratamiento de datos conforme a la Ley 1581 de 2012.
              </p>
            </div>
            {!signedIn && (
              <Link href="/?acceso=1" scroll={false} className={linkButton()}>
                Entrar <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {company}
            {info.legal.nit ? ` · NIT ${info.legal.nit}` : ""}
          </p>
          <nav aria-label="Información legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/legal" className="hover:text-ink">
              Centro legal
            </Link>
            <Link href="/legal/datos" className="hover:text-ink">
              Tratamiento de datos
            </Link>
            <Link href="/legal/terminos" className="hover:text-ink">
              Términos
            </Link>
            <Link href="/legal/pqr" className="hover:text-ink">
              PQR
            </Link>
          </nav>
        </div>
      </footer>

      <Suspense>
        <AccessDialog info={info} />
      </Suspense>
    </div>
  );
}
