import { useEffect, useEffectEvent, useRef, useState } from "react"
import { fieldByKey, pageOfPath, SITE_PAGES, type SiteField } from "@gehmit/ui/site-fields"
import { toast } from "@gehmit/ui/components/toast"
import { api } from "@/lib/api"
import { useResource } from "@/lib/use-resource"

/** Adresse du site public affiché dans l'aperçu (variable `VITE_SITE_URL` au build). */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL as string | undefined) ?? "http://localhost:5173"
const SITE_ORIGIN = new URL(SITE_URL).origin

/** Brouillon : un texte / une adresse d'image, ou `null` = « rétablir la valeur d'origine ». */
export type Draft = string | null

/**
 * État de l'onglet « Site » : valeurs enregistrées, brouillons non enregistrés,
 * champ sélectionné, et dialogue avec le site ouvert dans l'aperçu.
 *
 * Valeur affichée d'un champ = brouillon, sinon valeur enregistrée, sinon valeur d'origine.
 */
export function useSiteEditor() {
  const saved = useResource(() => api.get<Record<string, string>>("/api/admin/site"), [])
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [pageId, setPageId] = useState(SITE_PAGES[0].id)
  const [frameSrc, setFrameSrc] = useState(SITE_PAGES[0].path)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  /** Champs rétablis pendant cette session : l'aperçu rechargé pourrait encore avoir l'ancienne valeur en cache. */
  const resetKeys = useRef(new Set<string>())

  const savedEntries = saved.data
  const savedValue = (key: string): string | undefined => savedEntries?.[key]
  const defaultOf = (key: string) => fieldByKey(key)?.default ?? ""
  const valueOf = (key: string): string => {
    if (key in drafts) return drafts[key] ?? defaultOf(key)
    return savedValue(key) ?? defaultOf(key)
  }
  const isCustom = (key: string) => (key in drafts ? drafts[key] !== null : savedValue(key) !== undefined)
  const isDirty = (key: string) => key in drafts

  const post = (message: Record<string, unknown>) => frameRef.current?.contentWindow?.postMessage(message, SITE_ORIGIN)

  const onMessage = useEffectEvent((e: MessageEvent) => {
    if (e.origin !== SITE_ORIGIN || e.source !== frameRef.current?.contentWindow) return
    const m = e.data as { type?: string; key?: string; path?: string }
    if (m.type === "site:ready") setReady(true)
    if (m.type === "site:select" && m.key && fieldByKey(m.key)) setSelected(m.key)
    if (m.type === "site:route" && m.path) {
      const page = pageOfPath(m.path)
      if (page) setPageId(page.id)
    }
  })
  useEffect(() => {
    const handler = (e: MessageEvent) => onMessage(e)
    window.addEventListener("message", handler)
    return () => window.removeEventListener("message", handler)
  }, [])

  // Quand l'aperçu est prêt (et à chaque rechargement), on lui envoie tout ce que l'on sait :
  // il aurait sinon pu garder en cache d'anciennes valeurs.
  const sync = useEffectEvent(() => {
    const entries: Record<string, string | null> = { ...savedEntries, ...drafts }
    resetKeys.current.forEach((k) => {
      if (!(k in entries)) entries[k] = null
    })
    post({ type: "site:bulk", entries })
    if (selected) post({ type: "site:select", key: selected })
  })
  useEffect(() => {
    if (ready && savedEntries) sync()
  }, [ready, savedEntries])

  // Évite de perdre des brouillons en fermant l'onglet.
  const dirtyCount = Object.keys(drafts).length
  useEffect(() => {
    if (dirtyCount === 0) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirtyCount])

  /** Modifie un champ (aperçu immédiat, rien n'est enregistré). */
  const edit = (key: string, value: string) => {
    const base = savedValue(key) ?? defaultOf(key)
    setDrafts((d) => {
      const next = { ...d }
      if (value === base) delete next[key]
      else next[key] = value
      return next
    })
    post({ type: "site:draft", key, value })
  }

  /** Prépare le retour à la valeur d'origine (effectif à l'enregistrement). */
  const stageReset = (key: string) => {
    if (savedValue(key) === undefined) {
      discard(key)
      return
    }
    setDrafts((d) => ({ ...d, [key]: null }))
    post({ type: "site:draft", key, value: null })
  }

  /** Abandonne le brouillon : l'aperçu retrouve la valeur enregistrée. */
  const discard = (key: string) => {
    setDrafts((d) => {
      const next = { ...d }
      delete next[key]
      return next
    })
    post({ type: "site:draft", key, value: savedValue(key) ?? null })
  }

  const saveOne = async (key: string) => {
    const draft = drafts[key]
    if (draft === undefined) return
    if (draft === null) {
      await api.del(`/api/admin/site/entries?key=${encodeURIComponent(key)}`)
      resetKeys.current.add(key)
    } else {
      await api.put("/api/admin/site/entries", { key, value: draft })
      resetKeys.current.delete(key)
    }
    saved.setData((cur) => {
      const next = { ...cur }
      if (draft === null) delete next[key]
      else next[key] = draft
      return next
    })
    setDrafts((d) => {
      const next = { ...d }
      delete next[key]
      return next
    })
  }

  const save = async (keys: string[]) => {
    setSaving(true)
    try {
      for (const key of keys) await saveOne(key)
      toast.add({
        title: keys.length > 1 ? `${keys.length} modifications enregistrées` : "Modification enregistrée",
        description: "Le site public se met à jour en moins d'une minute.",
      })
    } catch (e) {
      toast.add({
        title: "Enregistrement impossible",
        description: e instanceof Error ? e.message : undefined,
      })
    } finally {
      setSaving(false)
    }
  }

  /** Change de page : recharge l'aperçu sur la page demandée. */
  const goToPage = (id: string) => {
    const page = SITE_PAGES.find((p) => p.id === id)
    if (!page) return
    setPageId(id)
    setFrameSrc(page.path)
    setSelected(null)
    setReady(false)
  }

  const select = (key: string | null) => {
    setSelected(key)
    post({ type: "site:select", key })
    if (key) post({ type: "site:focus", key })
  }

  const selectedField: SiteField | undefined = selected ? fieldByKey(selected) : undefined

  return {
    loading: saved.loading && !savedEntries,
    error: saved.error,
    reload: saved.reload,
    frameRef,
    frameSrc,
    pageId,
    goToPage,
    selected,
    selectedField,
    select,
    valueOf,
    isCustom,
    isDirty,
    edit,
    stageReset,
    discard,
    dirtyKeys: Object.keys(drafts),
    saving,
    save,
  }
}
