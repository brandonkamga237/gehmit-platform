import { Link } from "react-router"
import { cn } from "@gehmit/ui/cn"
import type { ArticleSummary } from "@/data/content"
import { articleDate } from "@/data/remote"
import { ArticleImage } from "./article-image"

/**
 * Carte d'article : image, rubrique et lecture, titre, chapô.
 * `lead` = mise en avant sur deux colonnes.
 */
export function ArticleCard({ article, lead = false, index }: { article: ArticleSummary; lead?: boolean; index?: number }) {
  const meta = [articleDate(article), `${article.readingMinutes} min`].filter(Boolean).join(" · ")
  return (
    <Link
      to={`/blog/${article.slug}`}
      className={cn(
        "group grid min-w-0 grid-cols-1 gap-4 rounded-card border border-line bg-surface p-3 transition-shadow duration-200 hover:shadow-float motion-reduce:transition-none",
        lead && "lg:grid-cols-12 lg:items-center lg:gap-block lg:p-4"
      )}
    >
      <ArticleImage
        article={article}
        index={index}
        sizes={lead ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"}
        frame={cn("aspect-[16/10] overflow-hidden rounded-tile bg-line", lead && "lg:col-span-7")}
      />
      <div className={cn("flex flex-col gap-2.5 p-2", lead && "lg:col-span-5 lg:p-4")}>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink-muted">
          {article.category ? (
            <span className="rounded-tile bg-surface-tint px-2.5 py-1 font-semibold text-ink">{article.category}</span>
          ) : null}
          {meta}
        </span>
        <span
          className={cn(
            "font-heading leading-[1.2] font-bold text-ink [overflow-wrap:anywhere] group-hover:text-gehmit",
            lead ? "text-h2" : "text-h3"
          )}
        >
          {article.title}
        </span>
        <p className={cn("text-body text-ink-muted", lead ? "line-clamp-4" : "line-clamp-3")}>{article.excerpt}</p>
      </div>
    </Link>
  )
}
