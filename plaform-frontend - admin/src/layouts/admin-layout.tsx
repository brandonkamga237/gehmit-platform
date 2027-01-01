import { useEffect, useState } from "react"
import { NavLink, Outlet, useLocation } from "react-router"
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  FolderOpenIcon,
  GraduationCapIcon,
  HandshakeIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  MessageSquareIcon,
  NewspaperIcon,
  PencilIcon,
  XIcon,
  type IconType,
} from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import type { CandidaturesSummary, MessagesSummary } from "@/lib/types"
import logoUrl from "@/assets/logo-mark-white.webp"

const PUBLIC_SITE = "https://gehmit.org"

interface NavItem {
  to: string
  label: string
  icon: IconType
  count?: "candidatures" | "messages"
}

const groups: { title?: string; items: NavItem[] }[] = [
  { items: [{ to: "/", label: "Tableau de bord", icon: LayoutDashboardIcon }] },
  {
    title: "Publier",
    items: [
      { to: "/site", label: "Site", icon: PencilIcon },
      { to: "/articles", label: "Articles", icon: NewspaperIcon },
      { to: "/evenements", label: "Événements", icon: CalendarDaysIcon },
      { to: "/formations", label: "Formations", icon: BookOpenIcon },
      { to: "/programmes", label: "Programmes", icon: GraduationCapIcon },
      { to: "/partenaires", label: "Partenaires", icon: HandshakeIcon },
      { to: "/medias", label: "Médiathèque", icon: FolderOpenIcon },
    ],
  },
  {
    title: "Relations",
    items: [
      { to: "/candidatures", label: "Candidatures", icon: InboxIcon, count: "candidatures" },
      { to: "/messages", label: "Messages", icon: MessageSquareIcon, count: "messages" },
      { to: "/newsletter", label: "Newsletter", icon: MailIcon },
    ],
  },
]

/** Non-lus de la boîte de réception, rafraîchis toutes les minutes. */
function useUnread() {
  const [unread, setUnread] = useState<{ candidatures: number; messages: number }>({
    candidatures: 0,
    messages: 0,
  })
  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const [c, m] = await Promise.all([
          api.get<CandidaturesSummary>("/api/admin/candidatures/summary"),
          api.get<MessagesSummary>("/api/admin/messages/summary"),
        ])
        if (alive) setUnread({ candidatures: c.unread, messages: m.unread })
      } catch {
        // compteurs facultatifs : la navigation reste utilisable
      }
    }
    void load()
    const id = window.setInterval(load, 60_000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [])
  return unread
}

function Nav({ unread }: { unread: { candidatures: number; messages: number } }) {
  return (
    <nav className="flex flex-col gap-group" aria-label="Administration">
      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-col gap-0.5">
          {g.title && (
            <span className="px-3 pb-2 font-heading text-caption text-gehmit-light">{g.title}</span>
          )}
          {g.items.map((item) => {
            const count = item.count ? unread[item.count] : 0
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "group relative flex h-10 items-center gap-3 rounded-sm px-3 text-small transition-colors",
                    isActive
                      ? "bg-white/[0.07] font-semibold text-surface before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-gehmit-light"
                      : "text-surface/65 hover:bg-white/[0.04] hover:text-surface"
                  )
                }
              >
                <item.icon className="size-[17px] shrink-0" strokeWidth={1.75} />
                <span className="flex-1">{item.label}</span>
                {count > 0 && (
                  <span className="tnum min-w-6 rounded-sm bg-gehmit-light px-1.5 text-center text-caption leading-5 font-semibold text-inverse-deep">
                    {count}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function SidebarFooter() {
  const { username, logout } = useAuth()
  return (
    <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
      <a
        href={PUBLIC_SITE}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 text-small text-surface/65 transition-colors hover:text-surface"
      >
        Voir le site
        <ArrowUpRightIcon className="size-3.5" />
      </a>
      <div className="flex items-center justify-between gap-2 px-3">
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gehmit text-caption font-semibold text-surface uppercase"
          >
            {(username ?? "?").slice(0, 1)}
          </span>
          <span className="truncate text-small text-surface/85">{username}</span>
        </span>
        <button
          type="button"
          onClick={logout}
          aria-label="Se déconnecter"
          title="Se déconnecter"
          className="inline-flex size-8 items-center justify-center rounded-sm text-surface/60 transition-colors hover:bg-white/[0.06] hover:text-surface"
        >
          <LogOutIcon className="size-4" />
        </button>
      </div>
    </div>
  )
}

/** Barre d'onglets mobile : les quatre tâches du quotidien, le reste dans « Plus ». */
function TabBar({
  unread,
  onMore,
}: {
  unread: { candidatures: number; messages: number }
  onMore: () => void
}) {
  const tab =
    "relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-caption font-medium text-ink-muted transition-colors aria-[current=page]:font-semibold aria-[current=page]:text-gehmit motion-reduce:transition-none"
  const items = [
    { to: "/", label: "Accueil", icon: LayoutDashboardIcon, count: 0 },
    { to: "/candidatures", label: "Candidatures", icon: InboxIcon, count: unread.candidatures },
    { to: "/messages", label: "Messages", icon: MessageSquareIcon, count: unread.messages },
    { to: "/site", label: "Site", icon: PencilIcon, count: 0 },
  ]
  return (
    <nav
      aria-label="Navigation mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map((i) => (
          <li key={i.to}>
            <NavLink to={i.to} end={i.to === "/"} className={tab}>
              <span className="relative">
                <i.icon aria-hidden className="size-[22px]" strokeWidth={1.6} />
                {i.count > 0 && (
                  <span className="tnum absolute -top-1.5 left-full -ml-1.5 min-w-4 rounded-full bg-gehmit px-1 text-center text-[11px] leading-4 font-semibold text-surface">
                    {i.count > 99 ? "99+" : i.count}
                    <span className="sr-only"> non lus</span>
                  </span>
                )}
              </span>
              {i.label}
            </NavLink>
          </li>
        ))}
        <li>
          <button type="button" onClick={onMore} className={cn(tab, "w-full")}>
            <MenuIcon aria-hidden className="size-[22px]" strokeWidth={1.6} />
            Plus
          </button>
        </li>
      </ul>
    </nav>
  )
}

export function AdminLayout() {
  const unread = useUnread()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  // Fermer le tiroir mobile à chaque navigation.
  const [prev, setPrev] = useState(pathname)
  if (prev !== pathname) {
    setPrev(pathname)
    setOpen(false)
  }

  return (
    <div className="flex min-h-svh bg-surface-alt">
      {/* Barre latérale — grand écran */}
      <aside className="sticky top-0 hidden h-svh w-[248px] shrink-0 flex-col gap-group overflow-y-auto bg-inverse-deep px-3 py-6 lg:flex">
        <div className="flex flex-col gap-1 px-3">
          <img src={logoUrl} alt="Gehmit" width={486} height={116} className="h-8 w-auto self-start" />
          <span className="text-caption text-surface/50">Administration</span>
        </div>
        <div className="flex-1">
          <Nav unread={unread} />
        </div>
        <SidebarFooter />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre du haut — mobile : le logo seul, la navigation est en bas */}
        <header className="sticky top-0 z-30 flex h-12 items-center bg-inverse-deep px-4 lg:hidden">
          <img src={logoUrl} alt="Gehmit" width={486} height={116} className="h-6 w-auto" />
        </header>

        <main className={cn("mx-auto w-full flex-1 px-gutter py-block max-lg:pb-24", pathname === "/site" ? "max-w-none" : "max-w-page")}>
          <Outlet />
        </main>
      </div>

      <TabBar unread={unread} onMore={() => setOpen(true)} />

      {/* Tiroir mobile : le menu complet (« Plus ») */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-inverse-deep/60"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-[280px] flex-col gap-group overflow-y-auto bg-inverse-deep px-3 py-5">
            <div className="flex items-center justify-between px-3">
              <img src={logoUrl} alt="Gehmit" width={486} height={116} className="h-7 w-auto" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer le menu"
                autoFocus
                className="inline-flex size-11 items-center justify-center text-surface"
              >
                <XIcon className="size-5" />
              </button>
            </div>
            <div className="flex-1">
              <Nav unread={unread} />
            </div>
            <SidebarFooter />
          </aside>
        </div>
      )}
    </div>
  )
}
