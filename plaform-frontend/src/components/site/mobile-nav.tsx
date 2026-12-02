import { useState } from "react"
import { Link, NavLink, useLocation } from "react-router"
import { Dialog } from "@base-ui/react/dialog"
import { motion } from "motion/react"
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CompassIcon,
  HouseIcon,
  MenuIcon,
  MessageCircleIcon,
  PhoneIcon,
  XIcon,
  type IconType,
} from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import { usePrograms } from "@/data/remote"
import { useContact, useWhatsappUrl } from "@/lib/site-content"
import { forCompanies, parcours, programStatus } from "@/data/parcours"
import { Logo } from "@/components/site/logo"
import { StatusDot } from "@/components/site/status-pill"
import { CtaLink } from "@/components/site/cta"
import { companyRoutes, programRoutes, secondaryLinks } from "@/components/site/nav-data"

const tabCls =
  "relative flex h-16 flex-col items-center justify-center gap-0.5 text-caption font-medium text-ink-muted transition-[color,transform] duration-150 active:scale-95 aria-[current=page]:text-gehmit data-[open=true]:text-gehmit motion-reduce:transition-none"

function TabIcon({ icon: Icon, active }: { icon: IconType; active: boolean }) {
  return (
    <span className="relative flex h-8 w-14 items-center justify-center">
      {active && (
        <motion.span
          layoutId="tab-pill"
          aria-hidden
          className="absolute inset-0 rounded-pill bg-surface-tint"
          transition={{ type: "spring", stiffness: 520, damping: 38 }}
        />
      )}
      <Icon aria-hidden className="relative size-[22px]" strokeWidth={active ? 2 : 1.5} />
    </span>
  )
}

/**
 * Navigation mobile : barre d'onglets en bas (à portée du pouce) et feuille
 * « Menu » pour le reste. Remplace le menu plein écran : le contenu reste
 * visible derrière, les cinq destinations utiles sont à un toucher.
 * Visible sous 1024 px seulement ; le bureau garde l'en-tête.
 */
export function MobileNav() {
  const { pathname } = useLocation()
  const contact = useContact()
  const whatsappUrl = useWhatsappUrl()
  const [open, setOpen] = useState(false)
  const programs = usePrograms()

  // Referme la feuille à chaque navigation (ajustement pendant le rendu).
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setOpen(false)
  }

  const inParcours = programRoutes.some((r) => pathname.startsWith(r))
  const inCompanies = companyRoutes.some((r) => pathname.startsWith(r))
  const isHome = pathname === "/"

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          <li>
            <NavLink to="/" end className={tabCls} aria-current={isHome ? "page" : undefined}>
              <TabIcon icon={HouseIcon} active={isHome && !open} />
              Accueil
            </NavLink>
          </li>
          <li>
            <NavLink to="/programmes" className={tabCls} aria-current={inParcours ? "page" : undefined}>
              <TabIcon icon={CompassIcon} active={inParcours && !open} />
              Parcours
            </NavLink>
          </li>
          <li>
            <NavLink to="/louer-developpeur" className={tabCls} aria-current={inCompanies ? "page" : undefined}>
              <TabIcon icon={BriefcaseIcon} active={inCompanies && !open} />
              Recruter
            </NavLink>
          </li>
          <li>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={tabCls}>
              <TabIcon icon={MessageCircleIcon} active={false} />
              Écrire
              <span className="sr-only"> sur WhatsApp (nouvel onglet)</span>
            </a>
          </li>
          <li>
            <Dialog.Trigger className={cn(tabCls, "w-full")} data-open={open}>
              <TabIcon icon={MenuIcon} active={open} />
              Menu
            </Dialog.Trigger>
          </li>
        </ul>
      </nav>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-inverse-deep/55 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none lg:hidden" />
        <Dialog.Popup
          aria-label="Menu"
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-sheet bg-surface text-ink shadow-overlay outline-none transition-transform duration-300 ease-soft data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none lg:hidden"
        >
          <div className="flex flex-col items-center px-gutter pt-2.5">
            <span aria-hidden className="h-1 w-10 rounded-pill bg-line-strong" />
            <div className="flex h-14 w-full items-center justify-between">
              <Logo variant="mark" tone="light" />
              <Dialog.Close
                aria-label="Fermer le menu"
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-alt active:bg-surface-tint"
              >
                <XIcon aria-hidden className="size-6" />
              </Dialog.Close>
            </div>
          </div>

          <Dialog.Title className="sr-only">Menu</Dialog.Title>

          <div className="flex flex-col gap-6 overflow-y-auto overscroll-contain px-gutter pb-6">
            <section aria-labelledby="menu-parcours" className="flex flex-col gap-3">
              <h2 id="menu-parcours" className="text-small font-bold text-ink-muted">
                Le parcours
              </h2>
              <ul className="grid grid-cols-2 gap-3">
                {parcours.map((stage, i) => {
                  return (
                    <li
                      key={stage.id}
                      className="flex flex-col gap-2 rounded-card bg-surface-alt p-4 [animation:menu-rise_0.45s_var(--ease-soft)_both] motion-reduce:animate-none"
                      style={{ animationDelay: `${60 + i * 50}ms` }}
                    >
                      <h3 className="font-heading text-small font-bold">{stage.verb}</h3>
                      <ul className="flex flex-col">
                        {stage.offers.map((o) => {
                          const st = programStatus(programs, o.programSlug)
                          return (
                            <li key={o.name}>
                              <Link
                                to={o.to}
                                className="flex min-h-10 items-center gap-2 text-small text-ink transition-colors active:text-gehmit"
                              >
                                {o.name}
                                {st && st.status !== "archived" && <StatusDot status={st.status} />}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section aria-labelledby="menu-companies" className="flex flex-col gap-3">
              <h2 id="menu-companies" className="text-small font-bold text-ink-muted">
                Vous êtes une entreprise ?
              </h2>
              <ul className="flex flex-wrap gap-2">
                {forCompanies.map((o) => (
                  <li key={o.name}>
                    <Link
                      to={o.to}
                      className="inline-flex min-h-11 items-center rounded-pill border border-line-strong px-4 text-small font-semibold transition-colors active:border-gehmit active:bg-surface-tint"
                    >
                      {o.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <ul className="flex flex-col border-t border-line">
              {secondaryLinks.map((l) => (
                <li key={l.to} className="border-b border-line">
                  <Link to={l.to} className="flex min-h-12 items-center justify-between text-body font-semibold">
                    {l.label}
                    <ArrowRightIcon aria-hidden className="size-4 text-ink-faint" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3 border-t border-line px-gutter pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <CtaLink to="/don" variant="donate" className="flex-1">
              Faire un don
            </CtaLink>
            <a
              href={`tel:${contact.phone.replace(/\s/g, "")}`}
              aria-label={`Appeler ${contact.phone}`}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink transition-colors active:bg-surface-tint"
            >
              <PhoneIcon aria-hidden className="size-5" />
            </a>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
