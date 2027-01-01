import { Link } from "react-router"
import { ArrowRightIcon, CalendarDaysIcon } from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import type { ArticleSummary, EventItem } from "@/data/content"
import { achievements } from "@/data/content"
import { forCompanies } from "@/data/parcours"
import { articleDate } from "@/data/remote"
import { dateParts } from "@/lib/date"
import { Photo } from "@/components/site/photo"
import { ArticleImage } from "@/components/site/article-image"
import { SitePhoto, T } from "@/components/site/editable"
import { useStats } from "@/lib/site-content"
import { ArrowLink, CtaLink } from "@/components/site/cta"
import { Section, ToneProvider } from "@/components/site/section"
import { Heading, SectionHeader } from "@/components/site/heading"
import { CountUp, Reveal } from "@/components/site/reveal"

/** Une couleur de fond par chiffre : les quatre tuiles se distinguent sans décor. */
const statTiles = [
  "bg-gehmit text-surface",
  "border border-line-strong bg-surface text-ink",
  "bg-inverse text-surface",
  "bg-surface-tint text-ink",
]

/** Chiffres clés : quatre tuiles, les nombres montent à l'écran. */
export function NumbersSection() {
  const stats = useStats()
  return (
    <Section bg="alt" compact>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s, i) => {
          const dark = i === 0 || i === 2
          return (
            <Reveal key={s.label} delay={i * 0.07} className={cn("flex flex-col gap-2 rounded-card p-5 sm:p-7", statTiles[i % statTiles.length])}>
              <dd className="font-heading text-display leading-none font-bold">
                <CountUp value={s.value} />
              </dd>
              <dt className={cn("text-small font-semibold", dark ? "text-surface" : "text-ink-muted")}>{s.label}</dt>
            </Reveal>
          )
        })}
      </dl>
    </Section>
  )
}

/** Sur le terrain : une grande photo et deux cartes. Date, chiffre, titre : rien d'autre. */
export function FieldSection() {
  const [lead, ...rest] = achievements
  if (!lead) return null
  return (
    <Section bg="surface" className="flex flex-col gap-block">
      <SectionHeader
        title={
          <T k="home.field.title" />
        }
        action={<ArrowLink to="/notre-impact">Notre impact</ArrowLink>}
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:grid-rows-2">
        <Reveal as="article" className="relative isolate flex min-h-[15rem] flex-col justify-end sm:min-h-[24rem] gap-2 overflow-hidden rounded-card p-6 text-surface sm:p-8 lg:col-span-5 lg:row-span-2">
          {lead.photo ? (
            <div aria-hidden className="absolute inset-0 -z-10 bg-inverse-soft">
              <Photo photo={lead.photo} sizes="(min-width: 1024px) 40vw, 100vw" />
              <div className="absolute inset-0 bg-linear-to-t from-inverse-deep via-inverse-deep/55 to-transparent" />
            </div>
          ) : null}
          <span className="text-caption font-semibold text-surface">{lead.date}</span>
          <span className="font-heading text-h1 leading-none font-bold">{lead.figure}</span>
          <h3 className="max-w-xs text-body font-semibold">{lead.title}</h3>
        </Reveal>

        {rest.map((a, i) => (
          <Reveal
            as="article"
            key={a.title}
            delay={0.1 + i * 0.08}
            className="flex items-center gap-5 rounded-card bg-surface-alt p-4 sm:gap-7 sm:p-5 lg:col-span-7"
          >
            {a.photo ? (
              <div className="aspect-square size-28 shrink-0 overflow-hidden rounded-tile bg-inverse-soft sm:size-40">
                <Photo photo={a.photo} sizes="160px" />
              </div>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <span className="text-caption font-semibold text-ink-muted">{a.date}</span>
              <span className="font-heading text-h2 leading-none font-bold text-gehmit">{a.figure}</span>
              <h3 className="text-small font-semibold text-ink">{a.title}</h3>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/** À venir et à lire : chaque colonne n'apparaît que si elle a du contenu. */
export function AgendaAndReading({ upcoming, articles }: { upcoming: EventItem[]; articles: ArticleSummary[] }) {
  const [lead, ...others] = articles
  if (upcoming.length === 0 && !lead) return null
  const both = upcoming.length > 0 && lead
  return (
    <Section bg="alt" className="grid gap-block lg:grid-cols-12">
      {upcoming.length > 0 && (
        <div className={both ? "flex flex-col gap-group lg:col-span-5" : "flex flex-col gap-group lg:col-span-12"}>
          <SectionHeader title="À venir" action={<ArrowLink to="/evenements">Agenda</ArrowLink>} />
          <UpcomingList events={upcoming} />
        </div>
      )}
      {lead && (
        <div className={both ? "flex flex-col gap-group lg:col-span-7" : "flex flex-col gap-group lg:col-span-12"}>
          <SectionHeader title="À lire" action={<ArrowLink to="/blog">Le blog</ArrowLink>} />
          <ReadingList lead={lead} others={others.slice(0, 2)} />
        </div>
      )}
    </Section>
  )
}

function UpcomingList({ events }: { events: EventItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {events.map((e) => {
        const d = dateParts(e.date)
        return (
          <li key={`${e.title}-${e.date}`}>
            <Link
              to="/evenements"
              className="group flex items-center gap-4 rounded-card bg-surface p-3 pr-5 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-float motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className="flex size-16 shrink-0 flex-col items-center justify-center rounded-tile bg-surface-tint">
                {d ? (
                  <>
                    <span className="tnum font-heading text-h3 leading-none font-bold text-gehmit">{d.day}</span>
                    <span className="pt-1 text-caption font-semibold text-ink-muted">{d.monthShort}</span>
                  </>
                ) : (
                  <CalendarDaysIcon aria-label="Date à confirmer" className="size-6 text-gehmit" />
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-body font-semibold text-ink group-hover:text-gehmit">{e.title}</span>
                <span className="text-small text-ink-muted">{[e.time, e.location].filter(Boolean).join(" · ")}</span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function ReadingList({ lead, others }: { lead: ArticleSummary; others: ArticleSummary[] }) {
  return (
    <div className="flex flex-col gap-3">
      <Link
        to={`/blog/${lead.slug}`}
        className="group grid gap-5 rounded-card bg-surface p-3 transition-shadow duration-200 hover:shadow-float motion-reduce:transition-none sm:grid-cols-2 sm:items-center"
      >
        <ArticleImage article={lead} index={0} sizes="(min-width: 1024px) 24vw, 100vw" frame="aspect-[4/3] overflow-hidden rounded-tile bg-line" />
        <div className="flex flex-col gap-2 p-2 sm:p-3">
          <span className="text-caption font-semibold text-ink-muted">
            {[articleDate(lead), lead.category].filter(Boolean).join(" · ")}
          </span>
          <span className="font-heading text-h3 font-bold text-ink group-hover:text-gehmit">{lead.title}</span>
        </div>
      </Link>
      {others.map((a, i) => (
        <Link
          key={a.slug}
          to={`/blog/${a.slug}`}
          className="group flex items-center gap-4 rounded-card bg-surface p-3 pr-5 transition-shadow duration-200 hover:shadow-float motion-reduce:transition-none"
        >
          <ArticleImage article={a} index={i + 1} sizes="96px" frame="size-20 shrink-0 overflow-hidden rounded-tile bg-line" />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-caption font-semibold text-ink-muted">{articleDate(a)}</span>
            <span className="text-body font-semibold text-ink group-hover:text-gehmit">{a.title}</span>
          </span>
          <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-gehmit" />
        </Link>
      ))}
    </div>
  )
}

/** Entreprises et donateurs : deux grandes cartes, une sombre, une claire. */
export function AudiencesSection() {
  return (
    <Section bg="surface" className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      <Reveal className="flex flex-col gap-group rounded-card bg-inverse p-7 text-surface sm:p-10">
        <ToneProvider tone="inverse">
          <div className="flex flex-col gap-2">
            <Heading size="h2">
              <T k="home.recruit.title" />
            </Heading>
            <p className="max-w-sm text-body text-surface/90">
              <T k="home.recruit.text" />
            </p>
          </div>
        </ToneProvider>
        <ul className="flex flex-wrap gap-2">
          {forCompanies.map((o) => (
            <li key={o.name}>
              <Link
                to={o.to}
                className="inline-flex min-h-11 items-center rounded-tile bg-surface/12 px-5 text-small font-semibold transition-[background-color,transform] duration-150 hover:bg-surface/22 active:scale-[0.97] motion-reduce:transition-none"
              >
                {o.name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto aspect-[21/9] overflow-hidden rounded-tile bg-inverse-soft sm:aspect-[16/9]">
          <SitePhoto k="home.recruit.photo" alt="Entretien individuel lors d'un programme Gehmit" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </Reveal>

      <Reveal delay={0.08} className="flex flex-col gap-group rounded-card bg-surface-tint p-7 sm:p-10">
        <div className="flex flex-col gap-2">
          <Heading size="h2">
            <T k="home.donate.title" />
          </Heading>
          <p className="max-w-sm text-body text-ink-muted">
            <T k="home.donate.text" />
          </p>
        </div>
        <dl className="grid gap-2 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-baseline justify-between gap-3 rounded-tile bg-surface px-4 py-3 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-1 sm:p-4">
              <dt className="text-small text-ink-muted">
                <T k={`donate.equiv.${n}.label`} />
              </dt>
              <dd className="tnum font-heading text-h3 leading-none font-bold whitespace-nowrap text-ink">
                <T k={`donate.equiv.${n}.amount`} />
              </dd>
            </div>
          ))}
        </dl>
        <CtaLink to="/don" variant="donate" arrow className="self-start">
          Faire un don
        </CtaLink>
      </Reveal>
    </Section>
  )
}
