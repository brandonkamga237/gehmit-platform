import { photoCaptions } from "@/data/photos"
import { SitePhoto } from "@/components/site/editable"
import { isCustomImage, useSiteValue } from "@/lib/site-content"
import { useArticleSummaries, useEvents, usePrograms } from "@/data/remote"
import { PartnerLogos } from "@/components/site/partner-logos"
import { Section } from "@/components/site/section"
import { Testimonial } from "@/components/site/testimonial"
import { HomeHero } from "./hero"
import { AgendaAndReading, AudiencesSection, FieldSection, NumbersSection } from "./sections"

/**
 * Accueil : une suite de sections autonomes (`./hero`, `./route`,
 * `./sections`) ; cette page ne fait que les ordonner et leur passer les
 * données. Le fond alterne clair / teinte / sombre pour rythmer le défilement.
 */
export function HomePage() {
  const programs = usePrograms()
  const events = useEvents()
  const articles = useArticleSummaries()
  const upcoming = (events ?? []).filter((e) => e.upcoming !== false).slice(0, 3)
  const photo = useSiteValue("home.testimonial.photo")

  return (
    <div className="flex flex-col">
      <HomeHero programs={programs} />
      <NumbersSection />
      <FieldSection />

      {(
        <Section bg="alt" className="grid items-center gap-block lg:grid-cols-12">
          <Testimonial className="mx-0 max-w-none lg:col-span-7" />
          <figure className="flex flex-col gap-2 lg:col-span-5">
            <div className="aspect-[16/9] overflow-hidden rounded-card bg-line sm:aspect-[4/3]">
              <SitePhoto k="home.testimonial.photo" alt="" sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
            {!isCustomImage(photo) && (
              <figcaption className="text-caption text-ink-muted">{photoCaptions["seminaire-echange"]}</figcaption>
            )}
          </figure>
        </Section>
      )}

      <AgendaAndReading upcoming={upcoming} articles={articles ?? []} />
      <AudiencesSection />
      <PartnerLogos title="Ils nous accompagnent" />
    </div>
  )
}
