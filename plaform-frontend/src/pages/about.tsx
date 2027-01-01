import { useContact } from "@/lib/site-content"
import { SitePhoto, T } from "@/components/site/editable"
import { Photo } from "@/components/site/photo"
import { Section } from "@/components/site/section"
import { ArrowLink, CtaLink } from "@/components/site/cta"
import { PageHero } from "@/components/site/page-header"
import { usePageMeta } from "@/lib/seo"
import { Heading } from "@/components/site/heading"
import { Reveal } from "@/components/site/reveal"

/** Les trois verbes de Gehmit, tels qu'ils figurent sur ses supports (les photos sont des illustrations fixes). */
const missions = [
  { verb: "Former", n: 1, photo: "paei-2026-atelier" },
  { verb: "Inspirer", n: 2, photo: "seminaire-presentation" },
  { verb: "Connecter", n: 3, photo: "seminaire-echange" },
] as const

export function AboutPage() {
  const contact = useContact()
  usePageMeta("À propos", "Qui est Gehmit : mission, méthode et programmes au service des carrières numériques au Cameroun.")
  return (
    <div className="flex flex-col">
      <PageHero
        trail={[{ label: "Accueil", to: "/" }, { label: "À propos" }]}
        title={<T k="about.hero.title" />}
        lede={<T k="about.hero.lede" />}
      />

      {/* Pourquoi */}
      <Section className="grid items-center gap-block lg:grid-cols-12">
        <div className="flex flex-col gap-group lg:col-span-6">
          <Heading>
            <T k="about.why.title" />
          </Heading>
          <p className="font-heading text-h3 font-bold text-ink">
            <T k="about.why.lead" />
          </p>
          <p className="max-w-text text-body text-ink-muted">
            <T k="about.why.text" />
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-card bg-line">
            <SitePhoto k="about.why.photo" alt="" sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
        </div>
      </Section>

      {/* Former. Inspirer. Connecter. */}
      <Section bg="alt" className="flex flex-col gap-block">
        <Heading>
          <T k="about.methods.title" />
        </Heading>
        <ul className="grid gap-4 md:grid-cols-3">
          {missions.map((m, i) => (
            <Reveal as="li" key={m.verb} delay={i * 0.08} className="flex">
              <article className="flex w-full flex-row overflow-hidden rounded-card bg-surface md:flex-col">
                <div className="w-24 shrink-0 overflow-hidden bg-line md:aspect-[16/10] md:w-auto">
                  <Photo photo={m.photo} alt="" sizes="(min-width: 768px) 30vw, 100vw" />
                </div>
                <div className="flex flex-col gap-1 p-4 md:gap-2 md:p-6">
                  <h3 className="font-heading text-h2 font-bold text-ink">{m.verb}</h3>
                  <p className="text-body text-ink-muted">
                    <T k={`about.method${m.n}.text`} />
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* Suite logique */}
      <Section className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Reveal className="flex flex-col gap-group rounded-card bg-surface-tint p-7 sm:p-10">
          <Heading size="h2">
            <T k="about.cta1.title" />
          </Heading>
          <p className="max-w-md text-body text-ink-muted">
            <T k="about.cta1.text" />
          </p>
          <CtaLink to="/programmes" arrow className="self-start">
            Voir le parcours
          </CtaLink>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-col gap-group rounded-card bg-surface-alt p-7 sm:p-10">
          <Heading size="h2">
            <T k="about.cta2.title" />
          </Heading>
          <p className="max-w-md text-body text-ink-muted">
            <T k="about.cta2.text" />
          </p>
          <ArrowLink to="/partenaire">Devenir partenaire</ArrowLink>
          <p className="text-small text-ink-muted">
            Ou écrivez-nous :{" "}
            <a href={`mailto:${contact.email}`} className="font-semibold text-ink hover:text-gehmit">
              {contact.email}
            </a>
          </p>
        </Reveal>
      </Section>
    </div>
  )
}
