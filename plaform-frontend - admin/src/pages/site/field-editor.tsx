import { useState } from "react"
import { SITE_PAGES, type SiteField } from "@gehmit/ui/site-fields"
import { Button } from "@gehmit/ui/components/button"
import { Input } from "@gehmit/ui/components/input"
import { Label } from "@gehmit/ui/components/label"
import { Textarea } from "@gehmit/ui/components/textarea"
import { cn } from "@gehmit/ui/cn"
import { mediaSrc } from "@/lib/api"
import { MediaPicker } from "@/components/admin/media-picker"
import { ChevronLeftIcon, InfoIcon } from "@gehmit/ui/icons"
import type { useSiteEditor } from "./use-site-editor"

type Editor = ReturnType<typeof useSiteEditor>

/** Édition d'un champ : valeur, emplacement sur le site, impact de la modification. */
export function FieldEditor({ field, editor }: { field: SiteField; editor: Editor }) {
  const value = editor.valueOf(field.key)
  const dirty = editor.isDirty(field.key)
  const custom = editor.isCustom(field.key)
  const page = SITE_PAGES.find((p) => p.id === field.page)
  const [picker, setPicker] = useState(false)
  const max = field.max ?? 400
  const tooLong = field.kind !== "image" && value.length > max

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => editor.select(null)}
        className="flex w-fit items-center gap-1.5 text-small font-semibold text-gehmit hover:underline"
      >
        <ChevronLeftIcon aria-hidden className="size-4" />
        Tous les champs
      </button>

      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-h3 font-bold text-ink">{field.label}</h2>
        <p className="text-small text-ink-muted">
          {page ? `Page « ${page.label} »` : "Toutes les pages"} · {field.section}
        </p>
      </div>

      {field.kind === "image" ? (
        <div className="flex flex-col gap-3">
          <Label className="text-small font-semibold">Image</Label>
          <div className="flex items-center gap-3">
            <span className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-center text-caption text-muted-foreground">
              {custom && value.startsWith("/") ? (
                <img src={mediaSrc(value)} alt="" className="h-full w-full object-cover" />
              ) : (
                "Photo d'origine"
              )}
            </span>
            <Button type="button" variant="outline" onClick={() => setPicker(true)}>
              {custom ? "Changer l'image" : "Choisir une image"}
            </Button>
          </div>
          <MediaPicker open={picker} onOpenChange={setPicker} onSelect={(img) => editor.edit(field.key, img.url)} />
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="site-field-value" className="text-small font-semibold">
            Texte
          </Label>
          {field.kind === "longtext" ? (
            <Textarea
              id="site-field-value"
              rows={5}
              value={value}
              onChange={(e) => editor.edit(field.key, e.target.value)}
              aria-describedby="site-field-count"
            />
          ) : (
            <Input
              id="site-field-value"
              value={value}
              onChange={(e) => editor.edit(field.key, e.target.value)}
              aria-describedby="site-field-count"
            />
          )}
          <p id="site-field-count" className={cn("text-caption", tooLong ? "font-semibold text-destructive" : "text-ink-muted")}>
            {value.length} / {max} caractères conseillés
            {tooLong ? " : un texte plus court s'affichera mieux" : ""}
          </p>
        </div>
      )}

      {field.hint && <p className="text-small text-ink-muted">{field.hint}</p>}

      <div className="flex gap-3 rounded-lg bg-surface-tint p-3.5 text-small text-ink">
        <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-gehmit" />
        <p>
          <span className="font-semibold">Impact : </span>
          {field.alsoOn
            ? `ce champ apparaît aussi sur ${field.alsoOn}. La modification s'applique partout.`
            : field.page === "all"
              ? "ce champ apparaît sur toutes les pages du site."
              : `ce champ n'apparaît que sur la page « ${page?.label} ».`}
        </p>
      </div>

      <div className="flex flex-col gap-2 border-t pt-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!dirty || editor.saving} onClick={() => void editor.save([field.key])}>
            {editor.saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
          {dirty && (
            <Button type="button" variant="ghost" onClick={() => editor.discard(field.key)}>
              Annuler
            </Button>
          )}
        </div>
        {custom && !(editor.isDirty(field.key) && editor.valueOf(field.key) === field.default) && (
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => editor.stageReset(field.key)}>
            Rétablir la valeur d&apos;origine
          </Button>
        )}
        {field.kind !== "image" && custom && (
          <p className="text-caption text-ink-muted">Valeur d&apos;origine : {field.default.replace(/\*([^*]+)\*/g, "$1")}</p>
        )}
      </div>
    </div>
  )
}
