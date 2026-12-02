import type { ArticleSummary } from "@/data/content"
import type { PhotoName } from "@/data/photos"
import { cn } from "@gehmit/ui/cn"
import { MediaImage, Photo } from "./photo"

/** Photos institutionnelles de repli : un article sans image en reçoit toujours la même, selon son adresse. */
const fallbacks: PhotoName[] = [
  "seminaire-presentation",
  "glab-table-ronde",
  "paei-2026-atelier",
  "seminaire-laureats",
  "glab-echanges",
  "paei-2024-promotion",
]

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/**
 * Image d'un article : la sienne si elle existe (et si le fichier est encore
 * là), sinon une photo institutionnelle, décorative. `frame` donne la taille.
 */
export function ArticleImage({
  article,
  index,
  sizes,
  frame,
  className,
}: {
  article: Pick<ArticleSummary, "slug" | "title" | "imageUrl" | "imageAlt">
  /** Rang dans la liste : deux articles voisins ne reçoivent jamais la même photo de repli. */
  index?: number
  sizes: string
  frame: string
  className?: string
}) {
  const motion = "transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
  const fallback = <Photo photo={fallbacks[(index ?? hash(article.slug)) % fallbacks.length]} alt="" sizes={sizes} className={cn(motion, className)} />
  if (!article.imageUrl) return <div className={frame}>{fallback}</div>
  return (
    <MediaImage
      src={article.imageUrl}
      alt={article.imageAlt ?? article.title}
      sizes={sizes}
      frame={frame}
      fallback={fallback}
      className={cn(motion, className)}
    />
  )
}
