import { useMemo, useState } from "react"
import { SearchIcon } from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import { useArticleSummaries } from "@/data/remote"
import { usePageMeta } from "@/lib/seo"
import { Section } from "@/components/site/section"
import { ArticleCard } from "@/components/site/cards"
import { PageHero } from "@/components/site/page-header"

/** Nombre d'articles affichés avant « Voir plus ». */
const PAGE_SIZE = 9

export function BlogPage() {
  usePageMeta("Blog", "Récits, retours d'expérience et conseils de l'équipe Gehmit sur les métiers du numérique.")
  const articles = useArticleSummaries()
  const [cat, setCat] = useState("Tous")
  const [query, setQuery] = useState("")
  const [shown, setShown] = useState(PAGE_SIZE)

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const a of articles ?? []) if (a.category) map.set(a.category, (map.get(a.category) ?? 0) + 1)
    return map
  }, [articles])

  const list = (articles ?? []).filter((a) => {
    const okCat = cat === "Tous" || a.category === cat
    const okQuery = !query || (a.title + " " + a.excerpt).toLowerCase().includes(query.toLowerCase())
    return okCat && okQuery
  })
  const filtering = cat !== "Tous" || query !== ""
  const lead = filtering ? undefined : (list.find((a) => a.featured) ?? list[0])
  const rest = list.filter((a) => a !== lead)
  const visible = rest.slice(0, shown)

  const reset = () => {
    setCat("Tous")
    setQuery("")
    setShown(PAGE_SIZE)
  }

  return (
    <div className="flex flex-col">
      <PageHero
        trail={[{ label: "Accueil", to: "/" }, { label: "Blog" }]}
        title={<>Récits, conseils <span className="accent-word">et coulisses</span>.</>}
        lede="Ce que nous apprenons sur le terrain, les parcours de celles et ceux que nous accompagnons, et des repères pour choisir sa voie."
      />

      <Section bg="alt" className="flex flex-col gap-block">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {counts.size > 0 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Rubriques">
              {["Tous", ...counts.keys()].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => {
                    setCat(c)
                    setShown(PAGE_SIZE)
                  }}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-tile border px-4 text-small font-semibold transition-colors duration-150 motion-reduce:transition-none",
                    cat === c ? "border-gehmit bg-gehmit text-surface" : "border-line-strong bg-surface text-ink hover:border-ink"
                  )}
                >
                  {c}
                  {c !== "Tous" && <span className={cn("text-caption", cat === c ? "text-surface" : "text-ink-muted")}>{counts.get(c)}</span>}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          <label className="flex h-12 w-full items-center gap-2.5 rounded-tile border border-line-strong bg-surface px-4 focus-within:border-gehmit lg:max-w-xs">
            <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-muted" />
            <span className="sr-only">Rechercher un article</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setShown(PAGE_SIZE)
              }}
              placeholder="Rechercher un article"
              className="w-full bg-transparent text-body text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
        </div>

        {/* Annonce le nombre de résultats aux lecteurs d'écran à chaque filtre. */}
        <p className="sr-only" role="status">
          {articles !== null && filtering ? `${list.length} article${list.length > 1 ? "s" : ""} trouvé${list.length > 1 ? "s" : ""}` : ""}
        </p>

        {articles === null ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-card bg-line motion-reduce:animate-none" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-card bg-surface p-7">
            <p className="font-heading text-h3 font-bold text-ink">
              {articles.length === 0 ? "Les premiers articles arrivent bientôt." : "Aucun article ne correspond."}
            </p>
            {filtering && (
              <button type="button" onClick={reset} className="text-body font-semibold text-gehmit underline-offset-4 hover:underline">
                Effacer la recherche
              </button>
            )}
          </div>
        ) : (
          <>
            {lead ? <ArticleCard article={lead} lead index={0} /> : null}
            {visible.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((a, i) => (
                  <ArticleCard key={a.slug} article={a} index={i + 1} />
                ))}
              </div>
            )}
            {rest.length > shown && (
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE_SIZE)}
                className="mx-auto inline-flex min-h-12 items-center rounded-tile border border-line-strong bg-surface px-7 text-small font-semibold text-ink transition-colors hover:border-ink"
              >
                Voir plus d&apos;articles ({rest.length - shown})
              </button>
            )}
          </>
        )}
      </Section>
    </div>
  )
}
