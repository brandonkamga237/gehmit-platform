import { cn } from "@gehmit/ui/cn"
import { useSiteValue } from "@/lib/site-content"
import { T } from "./editable"
import { useTone } from "./tone"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")

/** Témoignage (champs « Témoignage » de l'onglet Site) : citation, initiales et provenance. S'adapte au fond. */
export function Testimonial({ className }: { className?: string }) {
  const dark = useTone() === "inverse"
  const name = useSiteValue("home.testimonial.name")
  return (
    <figure className={cn("mx-auto flex max-w-4xl flex-col gap-group", className)}>
      <span aria-hidden className={cn("font-heading text-display leading-none font-bold", dark ? "text-gehmit-light" : "text-gehmit")}>
        “
      </span>
      <blockquote className={cn("font-heading text-h3 font-semibold sm:text-h2", dark ? "text-surface" : "text-ink")}>
        <T k="home.testimonial.quote" />
      </blockquote>
      <figcaption className="flex items-center gap-4">
        <span
          aria-hidden
          className={cn(
            "flex size-11 items-center justify-center rounded-full text-small font-semibold",
            dark ? "bg-gehmit-light text-inverse-deep" : "bg-gehmit text-surface"
          )}
        >
          {initials(name)}
        </span>
        <span className="flex flex-col">
          <span className={cn("text-body font-semibold", dark ? "text-surface" : "text-ink")}>
            <T k="home.testimonial.name" />
          </span>
          <span className={cn("text-small", dark ? "text-surface/80" : "text-ink-muted")}>
            <T k="home.testimonial.place" />
          </span>
        </span>
      </figcaption>
    </figure>
  )
}
