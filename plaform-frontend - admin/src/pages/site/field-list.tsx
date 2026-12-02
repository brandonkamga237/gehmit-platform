import { fieldsOfPage, plain, SITE_PAGES, type SiteField } from "@gehmit/ui/site-fields"
import { ChevronRightIcon, ImageIcon } from "@gehmit/ui/icons"
import { Badge } from "@gehmit/ui/components/badge"
import { mediaSrc } from "@/lib/api"
import type { useSiteEditor } from "./use-site-editor"

type Editor = ReturnType<typeof useSiteEditor>

/** Regroupe les champs par zone de la page, dans l'ordre d'apparition. */
function bySection(fields: SiteField[]) {
  const groups: { title: string; fields: SiteField[] }[] = []
  for (const f of fields) {
    const last = groups[groups.length - 1]
    if (last && last.title === f.section) last.fields.push(f)
    else groups.push({ title: f.section, fields: [f] })
  }
  return groups
}

/** Les champs de la page affichée : on clique sur l'un d'eux, ou directement sur le site. */
export function FieldList({ editor }: { editor: Editor }) {
  const page = SITE_PAGES.find((p) => p.id === editor.pageId)
  const own = fieldsOfPage(editor.pageId).filter((f) => f.page !== "all")
  const shared = fieldsOfPage(editor.pageId).filter((f) => f.page === "all")

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h3 font-bold text-ink">Page « {page?.label} »</h2>
        <p className="text-small text-ink-muted">
          Cliquez sur un texte ou une image surlignés dans l&apos;aperçu, ou choisissez un champ ci-dessous.
        </p>
      </div>
      {[...bySection(own), ...(shared.length ? [{ title: "Sur toutes les pages", fields: shared }] : [])].map((g) => (
        <section key={g.title} aria-label={g.title} className="flex flex-col gap-1.5">
          <h3 className="text-caption font-bold text-ink-muted">{g.title}</h3>
          <ul className="flex flex-col gap-1">
            {g.fields.map((f) => (
              <li key={f.key}>
                <FieldRow field={f} editor={editor} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function FieldRow({ field, editor }: { field: SiteField; editor: Editor }) {
  const value = editor.valueOf(field.key)
  const custom = editor.isCustom(field.key)
  const dirty = editor.isDirty(field.key)
  return (
    <button
      type="button"
      onClick={() => editor.select(field.key)}
      className="group flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left transition-colors hover:border-gehmit hover:bg-surface-tint"
    >
      {field.kind === "image" && (
        <span className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
          {custom && value.startsWith("/") ? (
            <img src={mediaSrc(value)} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon aria-hidden className="size-4 text-muted-foreground" />
          )}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-small font-semibold text-ink">{field.label}</span>
        <span className="line-clamp-1 text-caption text-ink-muted">
          {field.kind === "image" ? (custom ? "Image personnalisée" : "Photo d'origine du site") : plain(value)}
        </span>
      </span>
      {dirty ? (
        <Badge variant="secondary">Non enregistré</Badge>
      ) : custom ? (
        <Badge variant="default">Modifié</Badge>
      ) : null}
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-faint group-hover:text-gehmit" />
    </button>
  )
}
