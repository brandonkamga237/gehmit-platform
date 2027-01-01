import { cn } from "@gehmit/ui/cn"
import type { CandidaturesSummary } from "@/lib/types"

/** Filtres rapides : « À traiter » d'abord (c'est la tâche), les autres états ensuite. */
const CHIPS = [
  { value: "new", label: "À traiter" },
  { value: "in_progress", label: "En cours" },
  { value: "accepted", label: "Retenues" },
  { value: "rejected", label: "Non retenues" },
  { value: "archived", label: "Archivées" },
  { value: "all", label: "Toutes" },
] as const

/**
 * Choix de l'état à afficher, en puces défilantes (un doigt suffit sur mobile).
 * Les effectifs viennent du récapitulatif global ; dans un espace précis seul
 * « À traiter » est connu, les autres puces n'affichent donc pas de nombre.
 */
export function StatusChips({
  value,
  onChange,
  summary,
  domain,
}: {
  value: string
  onChange: (status: string) => void
  summary: CandidaturesSummary | null
  domain: string
}) {
  const count = (status: string): number | undefined => {
    if (!summary) return undefined
    if (domain === "all") return status === "all" ? summary.total : summary.byStatus?.[status] ?? 0
    return status === "new" ? summary.newByProgram?.[domain] ?? 0 : undefined
  }
  return (
    <div role="radiogroup" aria-label="État des candidatures" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none]">
      {CHIPS.map((c) => {
        const active = value === c.value
        const n = count(c.value)
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(c.value)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-4 text-small font-semibold transition-colors motion-reduce:transition-none",
              active ? "border-gehmit bg-gehmit text-surface" : "border-line-strong bg-card text-ink hover:border-ink"
            )}
          >
            {c.label}
            {n !== undefined && (
              <span className={cn("rounded-full px-1.5 text-caption tabular-nums", active ? "bg-surface text-ink" : "bg-surface-tint text-ink")}>{n}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
