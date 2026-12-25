"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertOctagon, Bell, CheckCheck, Ellipsis, LogOut, Megaphone, WifiOff, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { useSync } from "@/components/providers/sync-provider";
import { PwaBridge } from "@/components/pwa/pwa-bridge";
import { Button, cn } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { api } from "@/lib/client/api";
import { shiftsOn } from "@/lib/domain/calendar";
import { timeAgo } from "@/lib/domain/labels";
import type { NotificationView } from "@/lib/domain/views";
import { BrandMark } from "./brand-mark";
import { ImpersonationBar } from "./impersonation-bar";
import { ADMIN_NAV, ADMIN_WORKER_EXTRAS, WORKER_NAV, type NavItem } from "./nav";
import { ProfileGate } from "./profile-gate";
import { WorkdayClock } from "./workday-clock";

export function AppShell({ children }: { children: ReactNode }) {
  const { data } = useSync();
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null);
  const menu = menuOpenedAt === pathname;

  const nav = useMemo<NavItem[]>(() => {
    if (!data.me.isAdmin) return WORKER_NAV;
    const admin = data.me.scope === "total" ? ADMIN_NAV : ADMIN_NAV.filter((item) => !item.owner);
    return data.me.positionId ? [...admin, ...ADMIN_WORKER_EXTRAS] : admin;
  }, [data.me.isAdmin, data.me.positionId, data.me.scope]);

  if (data.me.mustChangePassword || data.me.needsConsent) {
    return (
      <>
        <PwaBridge />
        <ImpersonationBar />
        <ProfileGate />
      </>
    );
  }

  const primary = nav.filter((n) => n.primary).slice(0, 5);
  // El menú lateral no repite lo que solo existe en el celular; «Más» no repite lo que ya está abajo ni las secciones del Taller.
  const sidebar = nav.filter((n) => !n.mobileOnly);
  const more = data.me.isAdmin ? nav.filter((n) => !n.primary && n.group !== "Taller") : [];
  const moreCount = more.reduce((sum, n) => sum + (n.badge?.(data) ?? 0), 0);
  const isActive = (item: NavItem) => {
    const paths = item.match ?? [item.href];
    return paths.some((p) => (p === "/admin" || p === "/panel" ? pathname === p : pathname.startsWith(p)));
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <PwaBridge />
      <ImpersonationBar />
      <TopBar onBell={() => setDrawer(true)} />
      <Announcements />
      {data.demo && (
        <div className="border-b border-line bg-panel-2 px-4 py-1.5 text-center text-[13px] text-ink-soft">
          Demo con datos de ejemplo que se reinician
        </div>
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 sm:px-5 lg:px-8">
        <aside
          className="sticky top-[76px] hidden h-[calc(100dvh-76px)] w-56 shrink-0 flex-col overflow-y-auto overscroll-contain py-6 [scrollbar-width:thin] lg:flex"
          aria-label="Navegación principal"
        >
          <GroupedNav nav={sidebar} isActive={isActive} />
          <div className="mt-auto pt-4">
            <SignOutButton />
          </div>
        </aside>
        <main id="contenido" className="min-w-0 flex-1 pb-28 pt-4 lg:pb-10 lg:pt-6">
          {children}
        </main>
      </div>

      {/* Barra de tareas (mobile task bar) */}
      <nav
        aria-label="Barra de tareas"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {primary.map((item) => (
            <li key={item.href}>
              <BottomLink item={item} active={isActive(item)} />
            </li>
          ))}
          {data.me.isAdmin && (
            <li>
              <MoreButton active={menu} count={moreCount} onClick={() => setMenuOpenedAt(pathname)} />
            </li>
          )}
        </ul>
      </nav>

      <NotificationDrawer open={drawer} onClose={() => setDrawer(false)} />
      <MobileMenu open={menu} onClose={() => setMenuOpenedAt(null)} nav={data.me.isAdmin ? more : nav} isActive={isActive} />
      <NotificationPopups />
    </div>
  );
}

function TopBar({ onBell }: { onBell: () => void }) {
  const { data, connection } = useSync();
  return (
    <header className="safe-top sticky top-0 z-40 border-b border-line bg-panel">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center gap-3 px-4 sm:px-5 lg:px-8">
        <Link href={data.me.isAdmin ? "/admin" : "/panel"} className="flex min-w-0 items-center gap-2.5" aria-label="Inicio">
          <BrandMark className="size-9 shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[15px] font-semibold text-ink">
              {/* Phones get the short name so it is never cut in the middle. */}
              <span className="sm:hidden">
                {data.settings.legal.tradeName || "S.M.I."}
                {data.demo ? " · Demo" : ""}
              </span>
              <span className="hidden sm:inline">{data.settings.workshopName}</span>
            </p>
            <p className="truncate text-xs text-muted">
              {data.me.displayName}
              {data.me.positionTitle ? ` · ${data.me.positionTitle}` : data.me.isAdmin ? " · Administración" : ""}
            </p>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <WorkdayClock
            className="hidden sm:flex"
            date={data.today}
            shifts={shiftsOn(data.today, data.production.calendar)}
            timezone={data.settings.timezone}
          />
          <ConnectionDot state={connection} />
          <button
            type="button"
            onClick={onBell}
            aria-label={`Avisos${data.unread ? `: ${data.unread} sin leer` : ""}`}
            className="relative -mr-2 inline-flex size-11 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-hover hover:text-ink"
          >
            <Bell className="size-5" aria-hidden />
            {data.unread > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-urgent px-1 text-[11px] font-semibold tabular-nums text-on-alert">
                {data.unread > 99 ? "99+" : data.unread}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

/** Con conexión no estorba: solo se ve cuando algo falla. */
function ConnectionDot({ state }: { state: "online" | "syncing" | "offline" | "error" }) {
  const ok = state === "online" || state === "syncing";
  return (
    <span role="status" aria-live="polite" className={ok ? "sr-only" : "inline-flex items-center gap-1.5 text-[13px] font-medium text-blocked"}>
      {!ok && <WifiOff className="size-4" aria-hidden />}
      {ok ? "En línea" : state === "offline" ? "Sin conexión" : "Reconectando"}
    </span>
  );
}

/** Los avisos del negocio, quietos: se leen de una vez y no se cortan a mitad de frase. */
function Announcements() {
  const { data } = useSync();
  const [first, ...rest] = [...data.announcements].sort((a, b) => Number(b.level === "importante") - Number(a.level === "importante"));
  if (!first) return null;
  return (
    <section aria-label="Avisos del taller" className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-sm sm:px-5 lg:px-8">
        <Megaphone className={cn("mt-0.5 size-4 shrink-0", first.level === "importante" ? "text-pending" : "text-muted")} aria-hidden />
        <p className="line-clamp-2 min-w-0 text-ink-soft [overflow-wrap:anywhere]">
          {first.level === "importante" && <span className="font-semibold text-ink">Importante: </span>}
          {first.text.replace(/([ap])\. m\./g, "$1.\u00a0m.")}
        </p>
        {rest.length > 0 && (
          <Link href={data.me.isAdmin ? "/admin/avisos" : "/panel#avisos"} className="ml-auto shrink-0 font-semibold text-accent hover:underline">
            {rest.length} más
          </Link>
        )}
      </div>
    </section>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { data } = useSync();
  const count = item.badge?.(data) ?? 0;
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] transition-colors lg:min-h-9",
        active ? "bg-panel-2 font-semibold text-ink" : "font-medium text-ink-soft hover:bg-hover hover:text-ink",
      )}
    >
      <Icon className={cn("size-[18px] shrink-0", active ? "text-accent" : "text-muted")} strokeWidth={1.75} aria-hidden />
      <span className="min-w-0 truncate">{item.label}</span>
      {count > 0 && <span className="ml-auto text-[13px] tabular-nums text-muted">{count}</span>}
    </Link>
  );
}

function BottomLink({ item, active }: { item: NavItem; active: boolean }) {
  const { data } = useSync();
  const count = item.badge?.(data) ?? 0;
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium", active ? "text-ink" : "text-muted")}
    >
      {active && (
        <motion.span
          layoutId="tab-active"
          className="absolute inset-x-3 top-0 h-0.5 bg-accent"
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        />
      )}
      <span className="relative">
        <Icon className="size-[22px]" strokeWidth={1.75} aria-hidden />
        {count > 0 && (
          <span className="absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full bg-urgent px-1 text-[11px] font-semibold leading-[18px] tabular-nums text-on-alert">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
      {item.mobileLabel ?? item.label}
    </Link>
  );
}

/** «Más»: abre las funciones administrativas secundarias (Gestión, Equipo, Sistema). */
function MoreButton({ active, count, onClick }: { active: boolean; count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={cn("relative flex h-[64px] w-full flex-col items-center justify-center gap-1 text-xs font-medium", active ? "text-ink" : "text-muted")}
    >
      <span className="relative">
        <Ellipsis className="size-[22px]" strokeWidth={1.75} aria-hidden />
        {count > 0 && (
          <span className="absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full bg-urgent px-1 text-[11px] font-semibold leading-[18px] tabular-nums text-on-alert">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
      Más
    </button>
  );
}

function GroupedNav({ nav, isActive }: { nav: NavItem[]; isActive: (item: NavItem) => boolean }) {
  const groups: Array<[string | undefined, NavItem[]]> = [];
  for (const item of nav) {
    const last = groups[groups.length - 1];
    if (last && last[0] === item.group) last[1].push(item);
    else groups.push([item.group, [item]]);
  }
  return (
    <>
      {groups.map(([group, items], i) => (
        <div key={group ?? i} className="flex flex-col gap-0.5">
          {group && <p className={cn("eyebrow px-3 pb-1", i > 0 && "pt-6")}>{group}</p>}
          {items.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item)} />
          ))}
        </div>
      ))}
    </>
  );
}

function MobileMenu({ open, onClose, nav, isActive }: { open: boolean; onClose: () => void; nav: NavItem[]; isActive: (item: NavItem) => boolean }) {
  return (
    <Modal open={open} onClose={onClose} title="Más" size="sm">
      <div className="flex flex-col gap-1">
        <GroupedNav nav={nav} isActive={isActive} />
        <div className="mt-3 border-t border-line pt-3">
          <SignOutButton />
        </div>
      </div>
    </Modal>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="ghost"
      block
      loading={busy}
      icon={<LogOut className="size-5" />}
      onClick={async () => {
        setBusy(true);
        await api.auth.logout().catch(() => undefined);
        router.replace("/");
        router.refresh();
      }}
      className="justify-start"
    >
      Cerrar sesión
    </Button>
  );
}

function NotificationDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, refresh } = useSync();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const openItem = async (n: NotificationView) => {
    onClose();
    if (!n.read) void api.notifications.markRead([n.id]).then(refresh).catch(() => undefined);
    if (n.link) router.push(n.link);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Avisos"
      description={data.unread ? `${data.unread} sin leer` : "Estás al día"}
      footer={
        data.unread > 0 ? (
          <Button
            variant="secondary"
            loading={busy}
            icon={<CheckCheck className="size-4" />}
            onClick={async () => {
              setBusy(true);
              await api.notifications.markRead("all").catch(() => undefined);
              await refresh();
              setBusy(false);
            }}
          >
            Marcar todo como leído
          </Button>
        ) : undefined
      }
    >
      {data.notifications.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No hay avisos todavía.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {data.notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => openItem(n)}
                className={cn("flex w-full gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-hover")}
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-line-strong" : n.urgent ? "bg-urgent" : "bg-accent")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", n.read ? "text-ink-soft" : "font-semibold text-ink")}>{n.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{n.body}</span>
                  <span className="mt-1 block text-xs text-faint">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/**
 * Emergent windows for new notifications. Urgent ones (material requests
 * marked urgent, blocked work, new access requests…) block the screen until
 * acknowledged; the rest slide in and can be dismissed.
 */
function NotificationPopups() {
  const { popups, dismissPopup, refresh } = useSync();
  const router = useRouter();
  const urgent = popups.find((n) => n.urgent);
  const regular = popups.filter((n) => !n.urgent).slice(0, 3);

  const acknowledge = (n: NotificationView, go: boolean) => {
    dismissPopup(n.id);
    void api.notifications.markRead([n.id]).then(refresh).catch(() => undefined);
    if (go && n.link) router.push(n.link);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-[72px] z-50 flex flex-col items-center gap-2 px-3 sm:items-end sm:pr-6">
        <AnimatePresence initial={false}>
          {regular.map((n) => (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className="card pointer-events-auto w-full max-w-sm overflow-hidden p-0 shadow-panel "
            >
              <div className="flex gap-3 p-4">
                <Bell className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className=" font-semibold text-ink">{n.title}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{n.body}</p>
                  <div className="mt-3 flex gap-2">
                    {n.link && (
                      <Button size="sm" onClick={() => acknowledge(n, true)}>
                        Ver
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => acknowledge(n, false)}>
                      Entendido
                    </Button>
                  </div>
                </div>
                <button type="button" aria-label="Cerrar aviso" onClick={() => dismissPopup(n.id)} className="-mr-1 -mt-1 size-8 shrink-0 rounded-lg text-muted hover:text-ink">
                  <X className="mx-auto size-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Modal
        open={Boolean(urgent)}
        onClose={() => urgent && acknowledge(urgent, false)}
        title={urgent?.title ?? ""}
        dismissible
        footer={
          urgent && (
            <>
              <Button variant="secondary" onClick={() => acknowledge(urgent, false)}>
                Entendido
              </Button>
              {urgent.link && (
                <Button onClick={() => acknowledge(urgent, true)} icon={<AlertOctagon className="size-5" aria-hidden />}>
                  Atender ahora
                </Button>
              )}
            </>
          )
        }
      >
        <p className="text-base text-ink">{urgent?.body}</p>
        {urgent && <p className="mt-2 text-xs text-muted">{timeAgo(urgent.createdAt)}</p>}
      </Modal>
    </>
  );
}
