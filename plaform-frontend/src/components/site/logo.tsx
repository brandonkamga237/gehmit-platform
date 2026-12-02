import { cn } from "@gehmit/ui/cn"
import { useTone, type Tone } from "./tone"
import markUrl from "@/assets/logo-mark.webp"
import markWhiteUrl from "@/assets/logo-mark-white.webp"
import fullUrl from "@/assets/logo-full.webp"
import fullWhiteUrl from "@/assets/logo-full-white.webp"

/**
 * Logo Gehmit, fond transparent, deux déclinaisons :
 *  - `mark`  : le mot seul, lisible dès 24 px de haut (en-têtes, barres mobiles) ;
 *  - `full`  : mot + slogan + circuit, à partir de 96 px de haut (pied de page, pages d'accueil).
 * La couleur suit le ton du fond (vert sur clair, blanc sur sombre) sauf si `tone` est imposé.
 */
const files = {
  mark: { color: markUrl, white: markWhiteUrl, width: 486, height: 116 },
  full: { color: fullUrl, white: fullWhiteUrl, width: 619, height: 251 },
} as const

export function Logo({
  variant = "mark",
  tone,
  className,
}: {
  variant?: keyof typeof files
  tone?: Tone
  className?: string
}) {
  const ambient = useTone()
  const f = files[variant]
  return (
    <img
      src={(tone ?? ambient) === "inverse" ? f.white : f.color}
      width={f.width}
      height={f.height}
      alt="Gehmit"
      decoding="async"
      className={cn("w-auto", variant === "mark" ? "h-7 lg:h-8" : "h-24", className)}
    />
  )
}
