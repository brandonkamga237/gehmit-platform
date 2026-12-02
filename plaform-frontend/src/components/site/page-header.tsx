import { Link } from "react-router"
import type { ReactNode } from "react"
import { cn } from "@gehmit/ui/cn"
import { parcours } from "@/data/parcours"
import { Container } from "./section"
import { useTone } from "./tone"

export function Breadcrumb({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-small">
      {trail.map((item, i) => (
        <span key={item.label} className="flex items-center gap-2">
          {i > 0 && <span className="text-ink-faint">/</span>}
          {item.to ? (
            <Link to={item.to} className="text-ink-muted underline-offset-4 transition-colors hover:text-gehmit hover:underline">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-semibold text-ink">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

/** « Parcours · Verbe » : l'étape à laquelle appartient une offre, sans numéro. */
export function StageLine({ offer }: { offer: string }) {
  const stage = parcours.find((s) => s.offers.some((o) => o.name === offer || o.programSlug === offer))
  if (!stage) return null
  return (
    <p className="text-small text-ink-muted">
      Parcours ·{" "}
      <Link to="/programmes" className="font-heading font-bold text-ink underline-offset-4 hover:underline">
        {stage.verb}
      </Link>
    </p>
  )
}

/**
 * En-tête de page compact : fil d'Ariane, titre, une ligne d'explication et
 * les actions sur la même bande, soit ~150 px de haut. Le contenu de la page
 * commence dans le premier écran ; aucun visuel ne prend la place du texte.
 */
export function PageHero({
  trail,
  kicker,
  title,
  lede,
  actions,
  below,
  className,
}: {
  trail: { label: string; to?: string }[]
  kicker?: ReactNode
  title: ReactNode
  lede?: ReactNode
  actions?: ReactNode
  below?: ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-b border-line bg-surface-alt", className)}>
      <Container className="flex flex-col gap-2 py-4 lg:py-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Breadcrumb trail={trail} />
          {kicker}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-block gap-y-3">
          <div className="flex min-w-0 max-w-3xl flex-col gap-1.5">
            <h1 className="font-heading text-h1 font-bold text-ink text-balance">{title}</h1>
            {lede ? <div className="max-w-2xl text-body text-ink-muted">{lede}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-x-group gap-y-item">{actions}</div> : null}
        </div>
      </Container>
      {below}
    </section>
  )
}

/** Registre de chiffres ou de faits sous un en-tête : une tuile par valeur (2 colonnes mobile, 4 desktop). */
export function Ledger({ items }: { items: { label: string; value: string }[] }) {
  const dark = useTone() === "inverse"
  return (
    <Container>
      <dl className="grid grid-cols-2 gap-3 py-block lg:grid-cols-4">
        {items.map((f) => (
          <div
            key={f.label}
            className={cn("flex flex-col gap-1 rounded-card p-5", dark ? "bg-surface/10" : "border border-line bg-surface")}
          >
            <dd className={cn("tnum order-1 font-heading text-h2 font-bold", dark ? "text-surface" : "text-ink")}>{f.value}</dd>
            <dt className={cn("order-2 text-small", dark ? "text-surface/80" : "text-ink-muted")}>{f.label}</dt>
          </div>
        ))}
      </dl>
    </Container>
  )
}

/**
 * Lignes éditoriales titre / texte : remplace les blocs « trois colonnes »
 * répétés de page en page.
 */
export function InfoRows({ rows, className }: { rows: { title: string; text: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("flex flex-col border-t border-line-strong", className)}>
      {rows.map((r) => (
        <div key={r.title} className="grid gap-block border-b border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <dt className="font-heading text-h3 font-bold text-ink">{r.title}</dt>
          <dd className="max-w-xl text-body text-ink/75">{r.text}</dd>
        </div>
      ))}
    </dl>
  )
}
