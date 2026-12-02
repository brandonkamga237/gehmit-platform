import { useState } from "react"
import { PauseIcon, PlayIcon } from "@gehmit/ui/icons"
import { usePartners } from "@/data/remote"
import { mediaUrl } from "@/lib/api"
import { Section } from "@/components/site/section"

/** Largeur minimale d'une rangée : on répète la liste jusqu'à la remplir, quel que soit le nombre de partenaires. */
const MIN_ITEMS = 8
/** Secondes par partenaire : la vitesse reste la même qu'il y en ait 3 ou 30. */
const SECONDS_PER_ITEM = 5

/**
 * Bandeau des partenaires (administrés en back office) : défilement continu,
 * sans limite de nombre. Il s'arrête au survol et au focus, et un bouton
 * permet de le figer (WCAG 2.2.2). Avec « réduire les animations », il ne
 * défile plus : la rangée se parcourt à la main. Masqué s'il n'y en a aucun.
 */
export function PartnerLogos({ title }: { title: string }) {
  const partners = usePartners()
  const [paused, setPaused] = useState(false)
  if (partners.length === 0) return null

  const reps = Math.max(1, Math.ceil(MIN_ITEMS / partners.length))
  const unit = Array.from({ length: reps }, () => partners).flat()
  const duration = `${unit.length * SECONDS_PER_ITEM}s`

  return (
    <Section compact className="flex flex-col gap-group">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-small font-semibold text-ink-muted">{title}</h2>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="inline-flex min-h-11 items-center gap-2 rounded-tile px-3 text-small font-semibold text-ink-muted transition-colors hover:text-ink motion-reduce:hidden"
        >
          {paused ? <PlayIcon aria-hidden className="size-4" /> : <PauseIcon aria-hidden className="size-4" />}
          {paused ? "Reprendre le défilement" : "Mettre en pause le défilement"}
        </button>
      </div>

      <div
        className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:overflow-x-auto"
        data-paused={paused}
        style={{ "--marquee-duration": duration } as React.CSSProperties}
      >
        <ul className="marquee-track flex w-max">
          {unit.map((p, i) => (
            <PartnerItem key={`a-${i}`} name={p.name} logoUrl={p.logoUrl} description={p.description} />
          ))}
          {/* Seconde rangée : même contenu, ignorée des lecteurs d'écran, absente sans animation. */}
          {unit.map((p, i) => (
            <PartnerItem key={`b-${i}`} name={p.name} logoUrl={p.logoUrl} description={p.description} hidden />
          ))}
        </ul>
      </div>
    </Section>
  )
}

function PartnerItem({
  name,
  logoUrl,
  description,
  hidden = false,
}: {
  name: string
  logoUrl?: string
  description?: string
  hidden?: boolean
}) {
  return (
    <li
      title={description ?? name}
      aria-hidden={hidden || undefined}
      className={`flex h-24 w-48 shrink-0 items-center justify-center px-6 ${hidden ? "motion-reduce:hidden" : ""}`}
    >
      <PartnerMark name={name} logoUrl={logoUrl} />
    </li>
  )
}

/** Logo du partenaire ; son nom (sur trois lignes au plus) si le logo manque ou a disparu. */
function PartnerMark({ name, logoUrl }: { name: string; logoUrl?: string }) {
  const [failed, setFailed] = useState(false)
  if (logoUrl && !failed) {
    return (
      <img
        src={`${mediaUrl(logoUrl)}?w=320`}
        alt={name}
        width={160}
        height={56}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="max-h-12 w-auto object-contain opacity-80 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
      />
    )
  }
  return (
    <span className="line-clamp-3 text-center font-heading text-small font-bold text-ink [overflow-wrap:anywhere]">
      {name}
    </span>
  )
}
