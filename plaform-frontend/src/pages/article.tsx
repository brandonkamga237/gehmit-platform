import { Link, Navigate, useParams } from "react-router"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { InfoIcon, CheckCircle2Icon, AlertTriangleIcon } from "@gehmit/ui/icons"
import type { Article, Block } from "@/data/content"
import { articleDate, useArticleSummaries } from "@/data/remote"
import { fetchArticle, mediaUrl } from "@/lib/api"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@gehmit/ui/cn"
import { Container, Section } from "@/components/site/section"
import { MediaImage, Photo } from "@/components/site/photo"
import { Breadcrumb } from "@/components/site/page-header"
import { CtaLink } from "@/components/site/cta"
import { Heading } from "@/components/site/heading"
import { ArticleCard } from "@/components/site/cards"
import { ArticleToc, ReadingProgress, ShareBar } from "@/components/site/article-tools"


/** Transforme le markdown léger du rédacteur en éléments React. */
function richText(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    }
    if (/^\*[^*]+\*$/.test(part)) {
      return <em key={i} className="italic">{part.slice(1, -1)}</em>
    }
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (m) {
      const [, label, href] = m
      const className = "font-medium text-gehmit underline underline-offset-4"
      if (href.startsWith("/")) {
        return (
          <Link key={i} to={href} className={className}>
            {label}
          </Link>
        )
      }
      return (
        <a key={i} href={href} target="_blank" rel="noreferrer" className={className}>
          {label}
        </a>
      )
    }
    return part
  })
}

/** URL d'intégration pour YouTube (watch, youtu.be, shorts) ; null sinon. */
function youtubeEmbed(url: string): string | null {
  const m =
    url.match(/(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([\w-]{6,})/) ??
    url.match(/youtu\.be\/([\w-]{6,})/)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null
}

/** Cellule purement numérique (« 1 204 », « 12,5 % ») : jamais coupée sur ses espaces. */
const NUMERIC = /^[\d\s.,%+\-–]+$/

/** Une ligne `a | b | c` → cellules ; la première ligne sert d'en-tête. */
function TableBlock({ text, caption }: { text: string; caption?: string }) {
  const rows = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !/^\|?[\s:-]+\|[\s:|-]*$/.test(l))
    .map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()))
  const scroller = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const check = () => setScrollable(el.scrollWidth > el.clientWidth + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  if (rows.length === 0) return null
  const [head, ...body] = rows
  return (
    <figure className="flex flex-col gap-2">
      <div ref={scroller} className="overflow-x-auto border-y border-line-strong">
        <table className="w-full min-w-[480px] text-left [overflow-wrap:normal]">
          <thead>
            <tr className="border-b border-line-strong bg-surface-alt">
              {head.map((c, i) => (
                <th key={i} className={cn("px-4 py-3 text-small font-semibold text-ink", NUMERIC.test(c) && "whitespace-nowrap")}>
                  {richText(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                {row.map((c, j) => (
                  <td key={j} className={cn("px-4 py-3 text-small text-ink-muted", NUMERIC.test(c) && "tnum whitespace-nowrap")}>
                    {richText(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {scrollable && (
        <p className="text-caption text-ink-muted" aria-hidden>
          Faites défiler le tableau horizontalement →
        </p>
      )}
      {caption ? (
        <figcaption className="text-small text-ink-muted">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

/** Image d'un article : retirée avec sa légende si le fichier a disparu. */
function ImageBlock({ url, text, alt }: { url: string; text?: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <figure className="flex flex-col gap-2">
      <MediaImage
        src={url}
        alt={alt ?? text ?? ""}
        sizes="(max-width: 680px) 100vw, 680px"
        className="h-auto"
        onFail={() => setFailed(true)}
      />
      {text ? <figcaption className="text-small text-ink-muted">{text}</figcaption> : null}
    </figure>
  )
}


const CALLOUT_TONES = {
  info: { icon: InfoIcon, className: "bg-open-bg" },
  success: { icon: CheckCircle2Icon, className: "bg-surface-tint" },
  warning: { icon: AlertTriangleIcon, className: "bg-soon-bg" },
} as const

function BlockView({ block, id }: { block: Block; id?: string }) {
  switch (block.type) {
    case "h2":
      return (
        <Heading id={id} className="scroll-mt-28 pt-4">
          {richText(block.text)}
        </Heading>
      )
    case "h3":
      return <Heading as="h3" className="pt-2">{richText(block.text)}</Heading>
    case "quote":
      return (
        <blockquote className="my-4 flex flex-col gap-3 border-y border-line-strong py-8">
          <p className="font-heading text-h3 font-semibold text-ink sm:text-h2">
            {richText(block.text)}
          </p>
          {block.cite ? (
            <cite className="block text-small font-semibold not-italic text-ink-muted">{block.cite}</cite>
          ) : null}
        </blockquote>
      )
    case "image":
      return <ImageBlock url={block.url} text={block.text} alt={block.alt} />
    case "video": {
      const embed = youtubeEmbed(block.url)
      return (
        <figure className="flex flex-col gap-2">
          {embed ? (
            <div className="aspect-video w-full overflow-hidden bg-inverse">
              <iframe
                src={embed}
                title={block.text ?? "Vidéo"}
                loading="lazy"
                allow="accelerometer; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <video
              src={mediaUrl(block.url)}
              controls
              preload="metadata"
              className="w-full"
            />
          )}
          {block.text ? (
            <figcaption className="text-small text-ink-muted">{block.text}</figcaption>
          ) : null}
        </figure>
      )
    }
    case "table":
      return <TableBlock text={block.text} caption={block.caption} />
    case "callout": {
      const tone = CALLOUT_TONES[block.tone ?? "info"]
      const Icon = tone.icon
      return (
        <aside className={cn("flex gap-3.5 px-6 py-5", tone.className)}>
          <Icon className="mt-0.5 size-5 shrink-0 text-ink" />
          <p className="text-body text-ink">{richText(block.text)}</p>
        </aside>
      )
    }
    case "hr":
      return <hr className="border-t border-line" />
    case "ul":
      return (
        <ul className="list-disc space-y-2 pl-6 text-lead text-ink/80 marker:text-gehmit">
          {block.text.split("\n").filter((l) => l.trim() !== "").map((line, idx) => (
            <li key={idx}>{richText(line)}</li>
          ))}
        </ul>
      )
    case "ol":
      return (
        <ol className="list-decimal space-y-2 pl-6 text-lead text-ink/80 marker:font-semibold marker:text-gehmit">
          {block.text.split("\n").filter((l) => l.trim() !== "").map((line, idx) => (
            <li key={idx}>{richText(line)}</li>
          ))}
        </ol>
      )
    case "code":
      return (
        <pre className="overflow-x-auto bg-inverse p-5">
          <code className="font-mono text-small text-surface">{block.text}</code>
        </pre>
      )
    default:
      return <p className="text-lead text-ink/80">{richText(block.text)}</p>
  }
}

/** Titre d'onglet et meta description propres à l'article. */
function useArticleMeta(article: Article | null) {
  usePageMeta(article?.title, article?.excerpt)
}

export function ArticlePage() {
  const { slug } = useParams()
  const [state, setState] = useState<{ slug: string; article: Article | null } | null>(null)

  useEffect(() => {
    if (!slug) return
    let alive = true
    void fetchArticle(slug).then((article) => {
      if (alive) setState({ slug, article })
    })
    return () => {
      alive = false
    }
  }, [slug])

  const article = state !== null && state.slug === slug ? state.article : null
  useArticleMeta(article)

  if (state !== null && state.slug === slug && state.article === null) {
    return <Navigate to="/blog" replace />
  }

  if (!article) {
    return (
      <div className="flex flex-col bg-surface" aria-busy="true">
        <Container className="flex flex-col items-center pt-section pb-block">
          <div className="flex w-full max-w-text flex-col gap-5">
            <div className="h-4 w-32 animate-pulse rounded bg-line" />
            <div className="h-12 w-full animate-pulse rounded bg-line" />
            <div className="h-6 w-3/4 animate-pulse rounded bg-line" />
          </div>
        </Container>
        <Container className="flex justify-center pb-block">
          <div className="h-[240px] w-full max-w-5xl animate-pulse bg-line sm:h-[460px]" />
        </Container>
      </div>
    )
  }

  const headings = article.body.flatMap((b, i) =>
    b.type === "h2" ? [{ id: `section-${i}`, text: b.text.replace(/[*_]/g, "") }] : []
  )

  return (
    <div className="flex flex-col bg-surface">
      <ReadingProgress />

      <Container className="grid justify-center pt-block pb-block lg:grid-cols-[minmax(0,42.5rem)_15rem] lg:gap-16">
        <div className="mx-auto flex w-full max-w-text flex-col gap-4">
          <Breadcrumb trail={[{ label: "Blog", to: "/blog" }, { label: article.category }]} />
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink-muted">
            {article.category ? (
              <span className="rounded-tile bg-surface-tint px-2.5 py-1 font-semibold text-ink">{article.category}</span>
            ) : null}
            {articleDate(article)} · {article.readingMinutes} min de lecture
          </p>
          <h1 className="font-heading text-h1 font-bold text-ink text-balance">{article.title}</h1>
          <p className="text-lead text-ink-muted">{article.excerpt}</p>
        </div>
      </Container>

      {article.imageUrl ? (
        <Container className="flex justify-center pb-block">
          <MediaImage
            src={article.imageUrl}
            alt={article.imageAlt ?? article.title}
            sizes="(max-width: 640px) 100vw, 1040px"
            frame="h-[220px] w-full max-w-4xl overflow-hidden rounded-card sm:h-[420px]"
            priority
          />
        </Container>
      ) : article.photoLabel ? (
        <Container className="flex justify-center pb-block">
          <Photo label={article.photoLabel} className="h-[220px] w-full max-w-4xl rounded-card sm:h-[420px]" />
        </Container>
      ) : null}

      <Container className="grid justify-center gap-block pb-section lg:grid-cols-[minmax(0,42.5rem)_15rem] lg:gap-16">
        <article className="mx-auto flex w-full max-w-text flex-col gap-group [overflow-wrap:anywhere]">
          {article.body.map((block, i) => (
            <BlockView key={i} block={block} id={block.type === "h2" ? `section-${i}` : undefined} />
          ))}
          <ShareBar title={article.title} className="mt-block border-t border-line pt-block lg:hidden" />
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-28 flex flex-col gap-block">
            {headings.length >= 2 ? <ArticleToc headings={headings} /> : null}
            <ShareBar title={article.title} />
          </div>
        </aside>
      </Container>

      {article.cta ? (
        <Section bg="inverse" compact className="flex flex-wrap items-center justify-between gap-group">
          <div className="flex flex-col gap-2">
            <span className="font-heading text-h2 font-bold">{article.cta.title}</span>
            <span className="text-body text-surface/85">{article.cta.text}</span>
          </div>
          <CtaLink to={article.cta.to} arrow>
            {article.cta.label}
          </CtaLink>
        </Section>
      ) : null}

      <RelatedArticles current={article} />
    </div>
  )
}

/** À lire aussi : trois autres articles, de la même rubrique d'abord. */
function RelatedArticles({ current }: { current: Article }) {
  const all = useArticleSummaries()
  const others = (all ?? []).filter((a) => a.slug !== current.slug)
  const related = [...others.filter((a) => a.category === current.category), ...others.filter((a) => a.category !== current.category)].slice(0, 3)
  if (related.length === 0) return null
  return (
    <Section bg="alt" className="flex flex-col gap-block">
      <Heading>À lire aussi</Heading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((a, i) => (
          <ArticleCard key={a.slug} article={a} index={i + 2} />
        ))}
      </div>
    </Section>
  )
}
