import { Link } from "react-router"
import { usePrograms } from "@/data/remote"
import { parcours } from "@/data/parcours"
import type { ProgramStatus } from "@/data/content"
import type { PhotoName } from "@/data/photos"
import { usePageMeta } from "@/lib/seo"
import { PageHero } from "@/components/site/page-header"
import { Container } from "@/components/site/section"
import { ArrowLink, CtaLink } from "@/components/site/cta"
import { StatusDot } from "@/components/site/status-pill"
import { Photo } from "@/components/site/photo"
import { Heading } from "@/components/site/heading"
import { Reveal } from "@/components/site/reveal"
import { T } from "@/components/site/editable"

/** Photo institutionnelle des offres qui n'ont pas de fiche programme (illustration, sans légende). */
const offerPhotos: Record<string, PhotoName> = {
  TechPath: "seminaire-presentation",
  Caravanes: "seminaire-salle",
  "Junior Builders": "paei-2026-salle",
  "Rencontre Challenge": "seminaire-remise",
}

/** Libellé court de l'état ; la phrase complète (dates) est sur la fiche du programme. */
const shortStatus: Record<ProgramStatus, string> = {
  open: "Candidatures ouvertes",
  soon: "Bientôt",
  closed: "Fermé",
  archived: "Archivé",
}

export function ProgrammesPage() {
  const programs = usePrograms()
  usePageMeta("Programmes", "Le parcours Gehmit : s'orienter, se former, être accompagné, s'insérer. Conditions, durée, calendrier.")

  return (
    <div className="flex flex-col">
      <PageHero
        trail={[{ label: "Accueil", to: "/" }, { label: "Programmes" }]}
        title={<T k="programmes.hero.title" />}
        lede={<T k="programmes.hero.lede" />}
        below={
          <Container>
            <nav aria-label="Étapes du parcours" className="flex flex-wrap gap-2 pb-block">
              {parcours.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center rounded-tile border border-line-strong bg-surface px-5 text-small font-semibold text-ink transition-[border-color,background-color] duration-150 hover:border-gehmit hover:bg-surface-tint motion-reduce:transition-none"
                >
                  {s.verb}
                </a>
              ))}
            </nav>
          </Container>
        }
      />

      {parcours.map((stage, i) => (
        <section key={stage.id} id={stage.id} className={"scroll-mt-20 " + (i % 2 === 0 ? "bg-surface" : "bg-surface-alt")}>
          <Container className="grid gap-4 py-block lg:grid-cols-12 lg:gap-block lg:py-section">
            <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:col-span-3 lg:self-start">
              <Heading>{stage.verb}</Heading>
              <p className="max-w-xs text-body text-ink-muted">
                <T k={`programmes.stage.${stage.id}.text`} />
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-9">
              {stage.offers.map((o, k) => {
                const p = programs.find((x) => x.slug === o.programSlug)
                const closed = p?.status === "closed" || p?.status === "archived"
                const photo = p?.photo ?? offerPhotos[o.name]
                return (
                  <Reveal as="li" key={o.name} delay={k * 0.06} className="flex">
                    <article className="group flex w-full flex-row overflow-hidden rounded-card border border-line bg-surface transition-shadow duration-200 hover:shadow-float motion-reduce:transition-none sm:flex-col">
                      {photo ? (
                        <div className="w-24 shrink-0 overflow-hidden bg-line sm:aspect-[16/10] sm:w-auto">
                          <Photo
                            photo={photo}
                            alt={p?.photoAlt ?? ""}
                            sizes="(min-width: 1024px) 32vw, (min-width: 640px) 45vw, 96px"
                            className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                          />
                        </div>
                      ) : null}
                      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:gap-3 sm:p-5">
                        {p && (
                          <span className="flex items-center gap-2 text-small font-semibold text-ink">
                            <StatusDot status={p.status} />
                            {shortStatus[p.status]}
                          </span>
                        )}
                        <h3 className="font-heading text-h3 font-bold text-ink">
                          <Link to={o.to} className="transition-colors hover:text-gehmit">
                            {o.name}
                          </Link>
                        </h3>
                        <p className="line-clamp-2 text-body text-ink-muted sm:line-clamp-3">{p?.description ?? o.line}</p>
                        {p?.meta?.length ? (
                          <ul className="hidden flex-wrap gap-1.5 sm:flex">
                            {p.meta.slice(0, 3).map((m) => (
                              <li key={m} className="rounded-tile bg-surface-alt px-2.5 py-1 text-caption font-medium text-ink-muted">
                                {m}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 sm:pt-3">
                          {p && p.detail && !p.primaryCta.disabled && !closed ? (
                            <CtaLink to={p.primaryCta.to} className="min-h-11 px-5">
                              {p.primaryCta.label}
                            </CtaLink>
                          ) : null}
                          <ArrowLink to={o.to}>{p?.detail ? "Détails" : closed ? "M'avertir" : "Découvrir"}</ArrowLink>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                )
              })}
            </ul>
          </Container>
        </section>
      ))}
    </div>
  )
}
