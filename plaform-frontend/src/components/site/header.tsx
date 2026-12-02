import { useEffect, useRef, useState } from "react"
import { Link, NavLink, useLocation } from "react-router"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRightIcon, ChevronDownIcon } from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import { usePrograms } from "@/data/remote"
import { forCompanies, parcours, programStatus } from "@/data/parcours"
import { StatusDot } from "@/components/site/status-pill"
import { Logo } from "@/components/site/logo"
import { Photo } from "@/components/site/photo"
import { navItems, programRoutes } from "@/components/site/nav-data"

/** Le logo ramène à l'accueil : l'entrée « Accueil » est inutile sur ordinateur. */
const desktopItems = navItems.filter((i) => i.to !== "/")

/**
 * En-tête ordinateur : barre translucide, entrées espacées dont la pastille
 * de survol glisse d'une entrée à l'autre, point d'état sous la page active,
 * et un panneau « Programmes » flottant (photo + parcours + entreprises).
 * Sous 1024 px, la navigation passe par la barre du bas (`MobileNav`).
 */
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const location = useLocation()
  const programs = usePrograms()
  const closeTimer = useRef<number | undefined>(undefined)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Fermer le panneau à chaque navigation (ajustement pendant le rendu).
  const [prevPath, setPrevPath] = useState(location.pathname)
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const openMenu = () => {
    window.clearTimeout(closeTimer.current)
    setMenuOpen(true)
  }
  // Petit délai : traverser l'écart entre l'entrée et le panneau ne le referme pas.
  const closeMenuSoon = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 140)
  }

  const inPrograms = programRoutes.some((r) => location.pathname.startsWith(r))

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-surface/85 backdrop-blur-xl transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none",
        scrolled || menuOpen ? "border-line shadow-raised" : "border-transparent"
      )}
      onMouseEnter={() => window.clearTimeout(closeTimer.current)}
      onMouseLeave={() => {
        closeMenuSoon()
        setHovered(null)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false)
      }}
    >
      <div className="mx-auto flex h-14 max-w-page items-center justify-between gap-group px-gutter lg:h-[76px]">
        <Link to="/" aria-label="Gehmit — accueil" className="shrink-0 rounded-tile">
          <Logo variant="mark" tone="light" />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex lg:flex-1 lg:justify-center" aria-label="Navigation principale">
          {desktopItems.map((item) => {
            const pill = hovered === item.to && (
              <motion.span
                layoutId="nav-hover"
                aria-hidden
                className="absolute inset-0 -z-10 rounded-tile bg-surface-tint"
                transition={{ type: "spring", stiffness: 520, damping: 40 }}
              />
            )
            return item.menu ? (
              <span
                key={item.to}
                className="relative isolate flex items-center"
                onMouseEnter={() => {
                  setHovered(item.to)
                  openMenu()
                }}
              >
                {pill}
                <NavLink
                  to={item.to}
                  aria-current={inPrograms ? "page" : undefined}
                  className={cn(navCls, "pr-1.5", inPrograms && activeCls)}
                >
                  {item.label}
                </NavLink>
                <button
                  ref={toggleRef}
                  type="button"
                  aria-expanded={menuOpen}
                  aria-controls="menu-programmes"
                  aria-label="Afficher les programmes"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex h-10 items-center rounded-tile pr-3 pl-0.5 text-ink hover:text-gehmit"
                >
                  <ChevronDownIcon
                    aria-hidden
                    className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", menuOpen && "rotate-180")}
                  />
                </button>
              </span>
            ) : (
              <span
                key={item.to}
                className="relative isolate"
                onMouseEnter={() => {
                  setHovered(item.to)
                  setMenuOpen(false)
                }}
              >
                {pill}
                <NavLink to={item.to} className={({ isActive }) => cn(navCls, isActive && activeCls)}>
                  {item.label}
                </NavLink>
              </span>
            )
          })}
        </nav>

        <Link
          to="/don"
          className="inline-flex h-11 shrink-0 items-center rounded-tile bg-gold px-5 text-small font-semibold whitespace-nowrap text-ink transition-[background-color,transform] duration-150 hover:bg-gold-hover active:scale-[0.97] active:bg-gold-active motion-reduce:transition-none"
        >
          Faire un don
        </Link>
      </div>

      {/* Panneau « Programmes » : flottant sous la barre, pas une bande pleine largeur. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu-programmes"
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top center" }}
            className="pointer-events-none absolute inset-x-0 top-full hidden pt-2 lg:block"
          >
            <div className="mx-auto max-w-page px-gutter">
            <div className="pointer-events-auto grid grid-cols-[17rem_1fr] gap-5 rounded-card border border-line bg-surface p-3 shadow-overlay">
              <Link
                to="/programmes"
                className="group relative isolate flex min-h-72 flex-col justify-end gap-1 overflow-hidden rounded-tile bg-inverse-deep p-5 text-surface"
              >
                <div aria-hidden className="absolute inset-0 -z-10">
                  <Photo
                    photo="paei-2024-promotion"
                    sizes="272px"
                    className="transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-inverse-deep via-inverse-deep/50 to-transparent" />
                </div>
                <span className="font-heading text-h3 font-bold">De l'orientation à l'emploi</span>
                <span className="inline-flex items-center gap-2 text-small font-semibold">
                  Tout le parcours
                  <ArrowRightIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </span>
              </Link>

              <div className="flex flex-col gap-2 py-1 pr-1">
                <div className="grid grid-cols-4 gap-1">
                  {parcours.map((stage) => (
                    <div key={stage.id} className="flex flex-col">
                      <p className="px-3 pt-2 pb-1 text-small font-bold text-ink">{stage.verb}</p>
                      <ul className="flex flex-col">
                        {stage.offers.map((o) => {
                          const st = programStatus(programs, o.programSlug)
                          return (
                            <li key={o.name}>
                              <Link
                                to={o.to}
                                className="group flex flex-col gap-0.5 rounded-tile px-3 py-2.5 transition-colors hover:bg-surface-alt"
                              >
                                <span className="flex items-center gap-2 text-small font-semibold text-ink group-hover:text-gehmit">
                                  {o.name}
                                  {st && st.status !== "archived" && <StatusDot status={st.status} />}
                                </span>
                                <span className="text-caption text-ink-muted">{o.line}</span>
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line px-1 pt-3">
                  <span className="pr-1 text-small font-semibold text-ink">Entreprises</span>
                  {forCompanies.map((o) => (
                    <Link
                      key={o.name}
                      to={o.to}
                      className="inline-flex min-h-9 items-center rounded-tile border border-line-strong px-3 text-small font-medium text-ink transition-colors hover:border-gehmit hover:bg-surface-tint"
                    >
                      {o.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

const navCls =
  "relative inline-flex h-10 items-center px-4 text-small font-medium whitespace-nowrap text-ink transition-colors hover:text-gehmit"
/** Page active : couleur de marque et un point sous l'intitulé. */
const activeCls =
  "text-gehmit after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-gehmit"
