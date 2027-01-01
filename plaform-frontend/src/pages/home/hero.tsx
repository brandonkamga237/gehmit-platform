import { Link } from "react-router"
import type { Program } from "@/data/content"
import { parcours, programStatus } from "@/data/parcours"
import { EditBadge, SitePhoto, T } from "@/components/site/editable"
import { StatusDot } from "@/components/site/status-pill"
import { ArrowLink, CtaLink } from "@/components/site/cta"
import { Container, ToneProvider } from "@/components/site/section"
import { Heading } from "@/components/site/heading"

/** Héros plein cadre : qui nous sommes, la preuve en image, et le parcours à portée de main. */
export function HomeHero({ programs }: { programs: Program[] }) {
  return (
    <ToneProvider tone="inverse">
      <section className="relative isolate overflow-hidden bg-inverse-deep text-surface">
        <div aria-hidden className="absolute inset-0 -z-10">
          <SitePhoto k="home.hero.photo" priority sizes="100vw" className="hero-settle [object-position:50%_38%]" />
          {/* Voile : lisibilité du texte à gauche, photo visible à droite */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-inverse-deep/92 via-inverse-deep/78 via-42% to-inverse-deep/35" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-inverse-deep/95 to-transparent" />
        </div>

        <Container className="flex min-h-[min(60svh,640px)] flex-col justify-center gap-group py-block lg:min-h-[min(72svh,640px)] lg:py-section">
          <Heading as="h1" className="max-w-[16ch]">
            <T k="home.hero.title" />
          </Heading>
          <p className="max-w-xl text-lead text-surface/85">
            <T k="home.hero.text" />
          </p>
          <div className="flex flex-wrap items-center gap-x-group gap-y-item pt-1">
            <CtaLink to="/programmes" arrow>
              <T k="home.hero.cta1" />
            </CtaLink>
            <ArrowLink to="/louer-developpeur">
              <T k="home.hero.cta2" />
            </ArrowLink>
          </div>
        </Container>

        <EditBadge k="home.hero.photo" label="Modifier la photo du bandeau" />
        <ParcoursBar programs={programs} />
      </section>
    </ToneProvider>
  )
}

/** Barre du parcours : quatre étapes, leurs offres et leur statut. */
function ParcoursBar({ programs }: { programs: Program[] }) {
  return (
    <nav aria-label="Le parcours Gehmit" className="border-t border-white/15 bg-inverse-deep/70 backdrop-blur-sm">
      <Container>
        <ol className="grid grid-cols-2 lg:grid-cols-4">
          {parcours.map((stage) => (
            <li
              key={stage.id}
              className="flex flex-col gap-2 border-white/15 py-3.5 sm:py-5 max-lg:[&:nth-child(n+3)]:border-t max-lg:[&:nth-child(even)]:border-l max-lg:[&:nth-child(even)]:pl-5 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-5 lg:pr-4"
            >
              <Link to={`/programmes#${stage.id}`} className="flex items-baseline gap-2.5 hover:text-gehmit-light">
                <span className="font-heading text-lead font-bold sm:text-h3">{stage.verb}</span>
              </Link>
              <ul className="hidden flex-wrap gap-x-4 gap-y-1 sm:flex">
                {stage.offers.map((o) => {
                  const st = programStatus(programs, o.programSlug)
                  return (
                    <li key={o.name}>
                      <Link
                        to={o.to}
                        className="inline-flex items-center gap-1.5 text-small text-surface/75 underline-offset-4 transition-colors hover:text-surface hover:underline"
                      >
                        {o.name}
                        {st?.status === "open" && <StatusDot status="open" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </Container>
    </nav>
  )
}
