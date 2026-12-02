import { setDraft, setDrafts } from "./site-content"

/**
 * Pont avec l'onglet « Site » du back office. N'est lancé que si le site est
 * ouvert dans un cadre avec `?edit=1` : il surligne les champs modifiables,
 * remonte les clics à l'éditeur, et applique en direct les brouillons qu'il
 * envoie. Rien n'est enregistré ici : l'enregistrement passe par l'API
 * authentifiée du back office.
 */
export function startEditBridge() {
  const adminOrigin = (import.meta.env.VITE_ADMIN_ORIGIN as string | undefined) ?? "http://localhost:5174"
  const post = (message: Record<string, unknown>) => window.parent.postMessage(message, adminOrigin)
  document.documentElement.dataset.siteEdit = "true"

  const mark = (key: string | null) => {
    document.querySelectorAll("[data-selected]").forEach((el) => el.removeAttribute("data-selected"))
    if (key) document.querySelectorAll(`[data-site-field="${key}"]`).forEach((el) => el.setAttribute("data-selected", "true"))
  }

  // Un clic sur un champ le sélectionne dans l'éditeur au lieu de suivre le lien.
  document.addEventListener(
    "click",
    (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-site-field]")
      if (!el) return
      e.preventDefault()
      e.stopPropagation()
      const key = el.dataset.siteField ?? null
      mark(key)
      if (key) post({ type: "site:select", key })
    },
    true
  )

  window.addEventListener("message", (e) => {
    if (e.origin !== adminOrigin || e.source !== window.parent) return
    const m = e.data as { type?: string; key?: string; value?: string | null; entries?: Record<string, string | null> }
    if (m.type === "site:draft" && m.key) setDraft(m.key, m.value ?? null)
    if (m.type === "site:bulk" && m.entries) setDrafts(m.entries)
    if (m.type === "site:select") mark(m.key ?? null)
    if (m.type === "site:focus" && m.key) {
      mark(m.key)
      const el = document.querySelector(`[data-site-field="${m.key}"]`)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" })
    }
  })

  // Page courante : l'éditeur la suit (le titre change à chaque navigation).
  const reportRoute = () => post({ type: "site:route", path: window.location.pathname })
  const title = document.querySelector("title")
  if (title) new MutationObserver(reportRoute).observe(title, { childList: true })
  post({ type: "site:ready" })
  reportRoute()
}
