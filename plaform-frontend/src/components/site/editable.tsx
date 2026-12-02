import type { ReactNode } from "react"
import { fieldByKey } from "@gehmit/ui/site-fields"
import type { PhotoName } from "@/data/photos"
import { EDIT_MODE, isCustomImage, useSiteValue } from "@/lib/site-content"
import { Photo, MediaImage } from "@/components/site/photo"
import { useTone } from "@/components/site/tone"

/** Met en couleur les mots entourés de `*` ; la couleur suit le fond (clair ou sombre). */
function accent(value: string, dark: boolean): ReactNode[] {
  return value.split(/\*([^*]+)\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={dark ? "text-gehmit-light" : "accent-word"}>
        {part}
      </span>
    ) : (
      part
    )
  )
}

/**
 * Texte modifiable du site. Hors édition, il rend le texte tel quel ; dans
 * l'onglet « Site » du back office, il devient un champ surligné et cliquable.
 */
export function T({ k }: { k: string }) {
  const value = useSiteValue(k)
  const dark = useTone() === "inverse"
  const content = accent(value, dark)
  if (!EDIT_MODE) return <>{content}</>
  return (
    <span data-site-field={k} data-kind="text">
      {content}
    </span>
  )
}

/**
 * Image modifiable : la photo d'origine embarquée, ou l'image choisie dans la
 * médiathèque. Remplit son parent (lui donner une taille).
 */
export function SitePhoto({
  k,
  alt = "",
  sizes,
  priority,
  className,
}: {
  k: string
  alt?: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const value = useSiteValue(k)
  const original = (fieldByKey(k)?.default ?? "") as PhotoName
  const fallback = <Photo photo={original} alt={alt} sizes={sizes} priority={priority} className={className} />
  const image = isCustomImage(value) ? (
    <MediaImage src={value} alt={alt} sizes={sizes} priority={priority} className={className} fallback={fallback} />
  ) : (
    fallback
  )
  if (!EDIT_MODE) return image
  return (
    <span data-site-field={k} data-kind="image" className="contents">
      {image}
    </span>
  )
}

/**
 * Bouton « modifier » pour une image que des voiles ou du texte recouvrent
 * (photo de fond d'un bandeau) : visible seulement dans l'onglet « Site ».
 */
export function EditBadge({ k, label }: { k: string; label: string }) {
  if (!EDIT_MODE) return null
  return (
    <button
      type="button"
      data-site-field={k}
      data-kind="badge"
      className="absolute top-4 right-4 z-20 inline-flex min-h-11 items-center rounded-tile bg-surface px-4 text-small font-semibold text-ink shadow-float"
    >
      {label}
    </button>
  )
}
