import { useState } from "react"
import { SITE_PAGES } from "@gehmit/ui/site-fields"
import { Button } from "@gehmit/ui/components/button"
import { Skeleton } from "@gehmit/ui/components/skeleton"
import { SegmentedControl } from "@gehmit/ui/components/segmented-control"
import { PageHeader } from "@/components/admin/page-header"
import { FieldEditor } from "./field-editor"
import { FieldList } from "./field-list"
import { PreviewFrame } from "./preview-frame"
import { useSiteEditor } from "./use-site-editor"

/**
 * Onglet « Site » : la vraie plateforme, avec tous les textes et images
 * modifiables surlignés. On clique sur l'un d'eux, on le modifie, on voit
 * aussitôt le résultat et son impact, puis on enregistre.
 */
export function SitePage() {
  const editor = useSiteEditor()
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop")
  const dirty = editor.dirtyKeys.length

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Site"
        description="Modifiez les textes et les images de la plateforme directement sur le site : cliquez sur un élément surligné."
        actions={
          dirty > 0 ? (
            <Button disabled={editor.saving} onClick={() => void editor.save(editor.dirtyKeys)}>
              {editor.saving ? "Enregistrement…" : `Enregistrer ${dirty} modification${dirty > 1 ? "s" : ""}`}
            </Button>
          ) : null
        }
      />

      {editor.error && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-card p-3 text-small text-destructive">
          Impossible de charger les contenus du site ({editor.error}).{" "}
          <button type="button" onClick={editor.reload} className="font-semibold underline">
            Réessayer
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Page du site"
          value={editor.pageId}
          options={SITE_PAGES.map((p) => ({ value: p.id, label: p.label }))}
          onChange={editor.goToPage}
        />
        <SegmentedControl
          className="hidden xl:flex"
          label="Taille de l'aperçu"
          value={device}
          options={[
            { value: "desktop", label: "Ordinateur" },
            { value: "mobile", label: "Mobile" },
          ]}
          onChange={setDevice}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="hidden xl:block">
          <PreviewFrame frameRef={editor.frameRef} src={editor.frameSrc} device={device} />
        </div>
        <aside className="rounded-card border bg-card p-5 xl:sticky xl:top-4 xl:max-h-[calc(100svh-2rem)] xl:overflow-y-auto">
          {editor.loading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : editor.selectedField ? (
            <FieldEditor key={editor.selectedField.key} field={editor.selectedField} editor={editor} />
          ) : (
            <FieldList editor={editor} />
          )}
        </aside>
      </div>
    </div>
  )
}
