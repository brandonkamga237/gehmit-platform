import { useEffect, useRef } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { MotionConfig } from "motion/react"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { MobileNav } from "@/components/site/mobile-nav"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { Logo } from "@/components/site/logo"

/**
 * À chaque changement de page : retour en haut, et le focus passe sur le
 * contenu (sinon un utilisateur clavier ou lecteur d'écran reste sur le lien
 * qu'il vient d'activer, dans une page qui n'existe plus).
 */
export function ScrollToTop() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    if (first.current) {
      first.current = false
      return
    }
    document.getElementById("contenu")?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

/** Lien d'évitement : invisible, il apparaît au premier appui sur Tab. */
function SkipLink() {
  return (
    <a
      href="#contenu"
      className="sr-only z-[100] rounded-tile bg-inverse px-5 py-3 text-small font-semibold text-surface focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Aller au contenu
    </a>
  )
}

/** En-tête réduit pour les parcours de formulaire. */
export function SlimHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface-alt">
      <div className="mx-auto flex h-14 max-w-page items-center justify-between px-gutter lg:h-[72px]">
        <Link to="/" aria-label="Gehmit — accueil" className="rounded-sm">
          <Logo variant="mark" tone="light" />
        </Link>
        <div className="flex items-center gap-4 text-small text-ink-muted">
          <span className="hidden sm:inline">Besoin d'aide ?</span>
          <Link to="/contact" className="font-semibold text-gehmit hover:underline">
            Nous écrire
          </Link>
        </div>
      </div>
    </header>
  )
}

export function SiteLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <SkipLink />
        <ScrollToTop />
        <Header />
        <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>
        <Footer />
        <MobileNav />
        <WhatsAppButton />
      </div>
    </MotionConfig>
  )
}

export function FormLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <SkipLink />
        <ScrollToTop />
        <SlimHeader />
        <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </MotionConfig>
  )
}
