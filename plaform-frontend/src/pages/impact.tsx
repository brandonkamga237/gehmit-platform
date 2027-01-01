import { usePageMeta } from "@/lib/seo"
import { achievements } from "@/data/content"
import { useStats } from "@/lib/site-content"
import { Section } from "@/components/site/section"
import { CtaLink } from "@/components/site/cta"
import { Ledger, PageHero } from "@/components/site/page-header"
import { Figure, Photo } from "@/components/site/photo"
import { Heading } from "@/components/site/heading"
import { Testimonial } from "@/components/site/testimonial"

export function ImpactPage() {
  usePageMeta("Notre impact", "Ce que Gehmit a accompli : jeunes accompagnés, événements et résultats.")
  const stats = useStats()

  return (
    <div className="flex flex-col">
      <PageHero
        trail={[{ label: "Accueil", to: "/" }, { label: "Notre impact" }]}
        title={<>Ce que nous avons <span className="accent-word">accompli</span>.</>}
        lede="Des chiffres tenus à jour par l'équipe, et les rendez-vous qui les ont rendus possibles. Dernière mise à jour le 12 août 2026."
      />

      <div className="bg-surface">
        <Ledger items={stats} />
      </div>

      {/* Réalisations, en chronologie */}
      <Section className="flex flex-col gap-block">
        <Heading>
          Les rendez-vous marquants
        </Heading>
        <ol className="flex flex-col">
          {achievements.map((a) => (
            <li
              key={a.title}
              className="flex gap-4 border-t border-line-strong py-4 lg:grid lg:grid-cols-12 lg:gap-block lg:py-block"
            >
              {a.photo ? (
                <div className="order-first size-24 shrink-0 overflow-hidden rounded-tile bg-line lg:hidden">
                  <Photo photo={a.photo} alt="" sizes="96px" />
                </div>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-1 lg:col-span-3 lg:flex-none lg:gap-2">
                <span className="text-small text-ink-muted lg:font-heading lg:text-h3 lg:text-ink">{a.date}</span>
                <span className="tnum font-heading text-h2 leading-none font-bold text-gehmit">
                  {a.figure}
                </span>
                <span className="text-small font-semibold text-ink lg:hidden">{a.title}</span>
              </div>
              <div className="hidden flex-col gap-3 lg:col-span-4 lg:flex">
                <Heading as="h3">{a.title}</Heading>
                <p className="text-body text-ink/75">{a.text}</p>
              </div>
              {a.photo ? (
                <Figure
                  photo={a.photo}
                  alt={a.title}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  frameClassName="aspect-[16/10]"
                  className="hidden lg:col-span-5 lg:flex"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </Section>

      {/* Témoignage */}
      {(
        <Section bg="inverse">
          <Testimonial />
        </Section>
      )}

      {/* Suite */}
      <Section bg="tint" compact className="flex flex-wrap items-center justify-between gap-group">
        <div className="flex flex-col gap-2">
          <Heading>
            Soutenez la prochaine promotion.
          </Heading>
          <p className="text-body text-ink/75">Chaque don finance directement l'accompagnement d'un jeune.</p>
        </div>
        <CtaLink to="/don" arrow>
          Faire un don
        </CtaLink>
      </Section>
    </div>
  )
}
