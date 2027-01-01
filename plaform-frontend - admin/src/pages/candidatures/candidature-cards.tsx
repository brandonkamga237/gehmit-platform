import { cn } from "@gehmit/ui/cn"
import type { Candidature } from "@/lib/types"
import { candidateGist, candidateName, programLabel, STATUS_META, timeAgo } from "@/lib/inbox"
import { Skeleton } from "@gehmit/ui/components/skeleton"

/**
 * Liste des candidatures sur mobile : une carte par personne, nom et état
 * toujours visibles (le tableau, plus large que l'écran, les cachait).
 */
export function CandidatureCards({
  items,
  loading,
  onOpen,
}: {
  items: Candidature[]
  loading: boolean
  onOpen: (c: Candidature) => void
}) {
  if (loading && items.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[76px] w-full rounded-xl" />
        ))}
      </div>
    )
  }
  if (items.length === 0) {
    return <p className="rounded-xl border bg-card p-6 text-center text-small text-ink-muted">Rien à afficher ici.</p>
  }
  return (
    <ul className="flex flex-col gap-2">
      {items.map((c) => {
        const status = STATUS_META[c.status ?? "new"]
        const gist = candidateGist(c)
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onOpen(c)}
              className="flex min-h-[76px] w-full items-center gap-3 rounded-xl border bg-card p-3.5 text-left transition-colors active:bg-surface-tint motion-reduce:transition-none"
            >
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", c.readFlag ? "bg-transparent" : "bg-gehmit")} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn("truncate text-body text-ink", !c.readFlag && "font-bold")}>
                  {candidateName(c)}
                  {!c.readFlag && <span className="sr-only"> (non lue)</span>}
                </span>
                <span className="truncate text-small text-ink-muted">
                  {programLabel(c.program)} · {timeAgo(c.createdAt)}
                </span>
                {gist && <span className="truncate text-caption text-ink-muted">{gist}</span>}
              </span>
              <span className={cn("shrink-0 rounded-lg px-2.5 py-1 text-caption font-semibold", status.cls)}>{status.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
