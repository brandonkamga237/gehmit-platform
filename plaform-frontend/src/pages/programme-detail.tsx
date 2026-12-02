import { Link, Navigate, useParams } from "react-router"
import { usePrograms } from "@/data/remote"
import { stageOf } from "@/data/parcours"
import { Figure } from "@/components/site/photo"
import { Container, Section } from "@/components/site/section"
import { CtaLink } from "@/components/site/cta"
import { Parcours } from "@/components/site/parcours"
import { StatusDot } from "@/components/site/status-pill"
import { Breadcrumb } from "@/components/site/page-header"
import { usePageMeta } from "@/lib/seo"
import { Heading } from "@/components/site/heading"


export function ProgrammeDetailPage() {
  const { slug } = useParams()
  const programs = usePrograms()
  const program = programs.find((p) => p.slug === slug)
  usePageMeta(program?.name, program?.description)

  if (!program || !program.detail) {
    return <Navigate to="/programmes" replace />
  }
  const d = program.detail
  const closed = program.status === "closed" || program.status === "archived"
  const applyTo = closed ? "/contact" : `/candidature/${program.slug}`
  const applyLabel = closed ? "M'avertir à l'ouverture" : "Candidater"
  const secondaryTo = program.slug === "glab-sisters" ? "/partenaire" : "/contact"
  const stage = stageOf(program.slug)

  return (
    <div className="flex flex-col">
      {/* En-tête compact : le programme en une phrase, son état, l'action, les faits clés */}
      <section className="border-b border-line bg-surface-alt">
        <Container className="flex flex-col gap-3 py-4 lg:py-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Breadcrumb trail={[{ label: "Programmes", to: "/programmes" }, { label: program.name }]} />
            {stage && (
              <p className="text-small text-ink-muted">
                Parcours · <span className="font-heading font-bold text-ink">{stage.verb}</span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-block gap-y-4">
            <div className="flex min-w-0 max-w-3xl flex-col gap-1.5">
              <h1 className="font-heading text-h1 font-bold text-ink text-balance">{d.heroTitle}</h1>
              <p className="max-w-2xl text-body text-ink-muted">{d.heroText}</p>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <span className="flex items-center gap-2.5 text-small font-semibold text-ink">
                <StatusDot status={program.status} />
                {d.sideTitle}
              </span>
              <CtaLink to={applyTo} arrow>
                {applyLabel}
              </CtaLink>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {d.facts.map((f) => (
              <div key={f.label} className="flex flex-col rounded-tile border border-line bg-surface px-4 py-3">
                <dd className="font-heading text-body font-bold text-ink">{f.value}</dd>
                <dt className="text-caption text-ink-muted">{f.label}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Contenu + encart de candidature */}
      <Section className="grid items-start gap-block lg:grid-cols-12">
        <div className="flex flex-col gap-block lg:col-span-7">
          {d.sections.map((s) => (
            <div key={s.title} className="flex flex-col gap-5">
              <Heading>{s.title}</Heading>
              {s.body ? (
                <p className="max-w-2xl text-lead text-ink-muted">{s.body}</p>
              ) : null}
              {s.list ? (
                <ul className="grid max-w-2xl gap-2 sm:grid-cols-2">
                  {s.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 rounded-tile bg-surface-alt p-4">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-gehmit" />
                      <span className="text-body text-ink/85">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}

          <div className="flex flex-col gap-group">
            <Heading>Comment ça se passe</Heading>
            <ol className="grid max-w-2xl gap-3 sm:grid-cols-2">
              {d.steps.map((step) => (
                <li key={step.title} className="flex flex-col gap-1.5 rounded-card border border-line bg-surface p-5">
                  <span className="font-heading text-body font-bold text-ink">{step.title}</span>
                  <span className="text-small text-ink-muted">{step.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9">
        <Figure
          photo={program.photo}
          alt={program.photoAlt}
          position={program.photoPosition}
          sizes="(min-width: 1024px) 30vw, 100vw"
          frameClassName="aspect-[16/10] rounded-card"
        />
        <aside className="flex flex-col gap-5 rounded-card bg-inverse p-7 text-surface lg:p-8">
          <span className="flex items-center gap-2.5 text-small font-semibold text-surface/85">
            <StatusDot status={program.status} />
            {program.statusLabel}
          </span>
          <span className="font-heading text-h3 font-bold">
            {closed ? "Être averti de la réouverture" : "Votre candidature"}
          </span>
          <p className="text-small text-surface/85">{d.sideText}</p>
          <div className="flex flex-col gap-2.5 pt-1">
            <CtaLink to={applyTo} variant={closed ? "inverse" : "primary"} className="w-full">
              {d.sidePrimary}
            </CtaLink>
            {d.sideSecondary ? (
              <CtaLink to={secondaryTo} variant="outline-inverse" className="w-full">
                {d.sideSecondary}
              </CtaLink>
            ) : null}
          </div>
          <p className="border-t border-white/10 pt-4 text-small text-surface/80">
            Une question ?{" "}
            <Link to="/contact" className="font-semibold text-surface underline-offset-4 hover:underline">
              Écrivez-nous
            </Link>
          </p>
        </aside>
        </div>
      </Section>

      {/* Où se situe ce programme */}
      <section className="border-t border-line bg-surface-alt">
        <Container className="flex flex-col gap-block py-section">
          <Heading className="max-w-2xl">
            {program.name} dans votre parcours, <span className="accent-word">et la suite</span>.
          </Heading>
          <Parcours current={program.slug} />
        </Container>
      </section>
    </div>
  )
}
