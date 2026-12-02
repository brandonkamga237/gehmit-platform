import { useEffect, useRef, useState } from "react"
import { cn } from "@gehmit/ui/cn"

/** Barre fine sous l'en-tête qui se remplit au fil de la lecture (sans re-rendu : on pilote sa transformation). */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      const ratio = total > 0 ? Math.min(1, window.scrollY / total) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-14 z-30 h-1 print:hidden lg:top-[76px]">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gehmit" />
    </div>
  )
}

/** Sommaire de l'article : la rubrique en cours de lecture est repérée. */
export function ArticleToc({ headings }: { headings: { id: string; text: string }[] }) {
  const ids = headings.map((h) => h.id).join("|")
  const [active, setActive] = useState(headings[0]?.id)
  useEffect(() => {
    const els = ids.split("|").map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (first) setActive(first.target.id)
      },
      { rootMargin: "-120px 0px -65% 0px" }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [ids])

  return (
    <nav aria-label="Dans cet article" className="flex flex-col gap-3">
      <p className="text-small font-bold text-ink">Dans cet article</p>
      <ol className="flex flex-col border-l border-line-strong">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l-2 py-1.5 pl-4 text-small transition-colors",
                active === h.id ? "border-gehmit font-semibold text-gehmit" : "border-transparent text-ink-muted hover:text-ink"
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Partage : WhatsApp d'abord (le canal le plus utilisé), LinkedIn, et la copie du lien. */
export function ShareBar({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window === "undefined" ? "" : window.location.href
  const item =
    "inline-flex min-h-11 items-center rounded-tile border border-line-strong bg-surface px-4 text-small font-semibold text-ink transition-colors hover:border-ink"

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // presse-papiers indisponible : les deux autres liens restent utilisables
    }
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="text-small font-bold text-ink">Partager cet article</p>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={item}>
          WhatsApp<span className="sr-only"> (nouvel onglet)</span>
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={item}
        >
          LinkedIn<span className="sr-only"> (nouvel onglet)</span>
        </a>
        <button type="button" onClick={() => void copy()} className={item}>
          {copied ? "Lien copié" : "Copier le lien"}
        </button>
      </div>
      <span role="status" className="sr-only">
        {copied ? "Lien copié dans le presse-papiers" : ""}
      </span>
    </div>
  )
}
