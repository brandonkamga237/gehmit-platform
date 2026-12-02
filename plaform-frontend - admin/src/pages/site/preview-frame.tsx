import { useEffect, useRef, useState, type RefObject } from "react"
import { cn } from "@gehmit/ui/cn"
import { SITE_URL } from "./use-site-editor"

/** Largeur virtuelle de l'écran d'ordinateur simulé : le site s'y affiche à taille réelle, puis est réduit. */
const DESKTOP_WIDTH = 1280
const MOBILE_WIDTH = 390

/**
 * Le vrai site public dans un cadre (`?edit=1` active les champs surlignés).
 * Réduit à la largeur disponible pour qu'on voie la page entière comme sur un écran.
 */
export function PreviewFrame({
  frameRef,
  src,
  device,
}: {
  frameRef: RefObject<HTMLIFrameElement | null>
  src: string
  device: "desktop" | "mobile"
}) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const virtual = device === "desktop" ? DESKTOP_WIDTH : MOBILE_WIDTH
  const scale = device === "desktop" ? Math.min(1, size.width / DESKTOP_WIDTH) || 1 : 1
  const url = `${SITE_URL}${src}${src.includes("?") ? "&" : "?"}edit=1`

  return (
    <div
      ref={box}
      className={cn(
        "relative h-[calc(100svh-15rem)] min-h-[32rem] overflow-hidden rounded-card border border-line-strong bg-surface-tint",
        device === "mobile" && "flex justify-center"
      )}
    >
      {size.width > 0 && (
        <iframe
          ref={frameRef}
          key={url}
          src={url}
          title="Aperçu du site Gehmit"
          className="block origin-top-left border-0 bg-surface"
          style={{
            width: virtual,
            height: size.height / scale,
            transform: scale === 1 ? undefined : `scale(${scale})`,
          }}
        />
      )}
    </div>
  )
}
