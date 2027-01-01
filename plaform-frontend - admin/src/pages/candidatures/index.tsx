import { Columns3Icon, ListIcon, SearchIcon } from "@gehmit/ui/icons"
import { Pagination } from "@/components/admin/pagination"
import { Button } from "@gehmit/ui/components/button"
import { Input } from "@gehmit/ui/components/input"
import { SegmentedControl } from "@gehmit/ui/components/segmented-control"
import { useCandidatures } from "./use-candidatures"
import { SpaceSelect, SpacesRail } from "./spaces"
import { spaceTitle } from "./spaces-data"
import { PipelineBoard } from "./pipeline-board"
import { BulkBar, CandidatureTable } from "./candidature-table"
import { CandidatureDrawer } from "./candidature-drawer"
import { CandidatureCards } from "./candidature-cards"
import { StatusChips } from "./status-chips"

const VIEWS = [
  { value: "board" as const, label: "Pipeline", icon: Columns3Icon },
  { value: "list" as const, label: "Liste", icon: ListIcon },
]

/**
 * Boîte de réception des candidatures. La logique vit dans `useCandidatures` ;
 * cet écran assemble le rail des espaces, la barre d'outils, la vue (pipeline
 * ou liste) et le panneau de détail.
 */
export function CandidaturesPage() {
  const inbox = useCandidatures()
  const toProcess = inbox.domain === "all" ? inbox.newCount : (inbox.summary?.newByProgram?.[inbox.domain] ?? 0)

  return (
    <div className="flex gap-group">
      <SpacesRail domain={inbox.domain} summary={inbox.summary} newCount={inbox.newCount} onSelect={inbox.setDomain} />

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* En-tête : espace courant, triage, choix de la vue (ordinateur) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-heading text-h2 font-bold">{spaceTitle(inbox.domain)}</h1>
            <p className="text-small text-ink-muted">
              {inbox.listMode
                ? `${inbox.page?.totalElements ?? "…"} candidature${(inbox.page?.totalElements ?? 0) > 1 ? "s" : ""}`
                : `${inbox.board.length} candidature${inbox.board.length > 1 ? "s" : ""} dans cet espace`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {toProcess > 0 && (
              <Button size="sm" className="hidden h-9 gap-1.5 lg:inline-flex" onClick={() => void inbox.startTriage()}>
                Traiter une par une ({toProcess})
              </Button>
            )}
            {inbox.domain !== "all" && (
              <SegmentedControl className="hidden lg:flex" label="Affichage" value={inbox.view} onChange={inbox.setView} options={VIEWS} />
            )}
          </div>
        </div>

        {/* Espace (mobile), recherche, état */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <SpaceSelect domain={inbox.domain} onSelect={inbox.setDomain} />
            {toProcess > 0 && (
              <Button className="h-11 lg:hidden" aria-label={`Traiter une par une (${toProcess})`} onClick={() => void inbox.startTriage()}>
                Traiter ({toProcess})
              </Button>
            )}
            <div className="relative min-w-52 flex-1 sm:max-w-sm">
              <SearchIcon aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
              <Input
                value={inbox.q}
                onChange={(e) => inbox.setQ(e.target.value)}
                placeholder="Rechercher un nom, un e-mail…"
                aria-label="Rechercher une candidature"
                className="h-11 pl-9"
              />
            </div>
          </div>
          {inbox.listMode && (
            <StatusChips value={inbox.status} onChange={inbox.setStatus} summary={inbox.summary} domain={inbox.domain} />
          )}
        </div>

        {inbox.error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-5 py-4 text-small">{inbox.error}</div>
        )}

        {inbox.listMode ? (
          <>
            <div className="md:hidden">
              <CandidatureCards items={inbox.items} loading={inbox.loading} onOpen={(x) => void inbox.openDetail(x)} />
            </div>
            <CandidatureTable
              items={inbox.items}
              loading={inbox.loading}
              selected={inbox.selected}
              allSelected={inbox.allSelected}
              onToggle={inbox.toggleSelect}
              onToggleAll={inbox.toggleAll}
              onOpen={(x) => void inbox.openDetail(x)}
              onStatus={(x, s) => void inbox.update(x.id, { status: s })}
            />
            <Pagination page={inbox.page} pageNo={inbox.pageNo} size={inbox.size} onPage={inbox.setPageNo} onSize={inbox.setSize} />
          </>
        ) : (
          <PipelineBoard
            board={inbox.board}
            onOpen={(x) => void inbox.openDetail(x)}
            onMove={(x, s) => inbox.update(x.id, { status: s })}
          />
        )}

        <BulkBar
          count={inbox.selected.size}
          busy={inbox.bulkBusy}
          onMarkRead={() => void inbox.bulk({ readFlag: true }, "Marquées comme lues")}
          onArchive={() => void inbox.bulk({ status: "archived" }, "Archivées")}
          onClear={inbox.clearSelection}
        />

        <CandidatureDrawer
          candidature={inbox.open}
          triage={inbox.triage}
          queueSize={inbox.queue.length}
          onDecide={(s) => void inbox.decide(s)}
          onClose={inbox.closeDetail}
          onUpdate={inbox.update}
          onDelete={inbox.remove}
        />
      </div>
    </div>
  )
}
