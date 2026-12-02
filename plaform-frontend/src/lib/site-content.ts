import { useSyncExternalStore } from "react"
import { fieldByKey } from "@gehmit/ui/site-fields"
import { useRemoteContent } from "@/data/remote"

/**
 * Textes et images modifiables du site (voir `@gehmit/ui/site-fields`).
 * Valeur d'un champ = brouillon de l'éditeur (aperçu), sinon valeur
 * enregistrée dans le back office, sinon valeur d'origine du registre.
 */

/** Vrai quand le site est ouvert dans l'onglet « Site » du back office (`?edit=1`, dans un cadre). */
export const EDIT_MODE: boolean = (() => {
  if (typeof window === "undefined") return false
  try {
    return new URLSearchParams(window.location.search).get("edit") === "1" && window.self !== window.top
  } catch {
    return false
  }
})()

/** Brouillons envoyés par l'éditeur ; `null` = « revenir à la valeur d'origine ». */
let drafts: Record<string, string | null> = {}
const listeners = new Set<() => void>()

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const getDrafts = () => drafts

export function setDraft(key: string, value: string | null) {
  drafts = { ...drafts, [key]: value }
  listeners.forEach((fn) => fn())
}

export function setDrafts(entries: Record<string, string | null>) {
  drafts = { ...drafts, ...entries }
  listeners.forEach((fn) => fn())
}

/** Valeurs de plusieurs champs d'un coup (un seul abonnement). */
export function useSiteValues(keys: string[]): string[] {
  const remote = useRemoteContent()?.site
  const local = useSyncExternalStore(subscribe, getDrafts)
  return keys.map((key) => {
    const fallback = fieldByKey(key)?.default ?? ""
    if (key in local) return local[key] ?? fallback
    return remote?.[key] ?? fallback
  })
}

export const useSiteValue = (key: string): string => useSiteValues([key])[0]

/** Une image de la médiathèque (adresse) a remplacé la photo d'origine. */
export const isCustomImage = (value: string) => value.startsWith("/") || /^https?:\/\//.test(value)

/** Coordonnées de l'organisation, modifiables (pied de page, menu mobile, contact). */
export function useContact() {
  const [email, phone, city] = useSiteValues(["contact.info.email", "contact.info.phone", "contact.info.city"])
  return { email, phone, city }
}

export function useWhatsappUrl() {
  return `https://wa.me/${useSiteValue("contact.info.whatsapp").replace(/\D/g, "")}`
}

/** Chiffres clés (accueil, page Notre impact). */
export function useStats() {
  const v = useSiteValues([1, 2, 3, 4].flatMap((i) => [`stats.${i}.value`, `stats.${i}.label`]))
  return [0, 1, 2, 3].map((i) => ({ value: v[i * 2], label: v[i * 2 + 1] }))
}
