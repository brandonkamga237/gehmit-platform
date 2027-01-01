import { useState } from "react"
import { Link } from "react-router"
import { CheckIcon } from "@gehmit/ui/icons"
import { forCompanies, parcours } from "@/data/parcours"
import { apiPost } from "@/lib/api"
import { useContact } from "@/lib/site-content"
import { T } from "./editable"
import { ToneProvider } from "./section"
import { Heading } from "./heading"
import { Logo } from "./logo"

const orgLinks = [
  { label: "À propos", to: "/a-propos" },
  { label: "Notre impact", to: "/notre-impact" },
  { label: "Événements", to: "/evenements" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
  { label: "Faire un don", to: "/don" },
]

/** Pied de page : fond sombre (tous les textes tiennent le contraste AA), lettre d'information en carte. */
export function Footer() {
  const contact = useContact()
  const [email, setEmail] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")

  return (
    <ToneProvider tone="inverse">
      <footer className="bg-inverse text-surface">
        <div className="mx-auto flex max-w-page flex-col gap-block px-gutter pt-section pb-28 lg:pb-block">
          {/* Lettre d'information */}
          <section
            aria-labelledby="newsletter-title"
            className="rounded-card bg-gehmit p-7 sm:p-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-block"
          >
            <div className="flex flex-col gap-3">
              <Heading id="newsletter-title" size="h2" className="text-balance">
                <T k="footer.newsletter.title" />
              </Heading>
              <p className="text-body text-surface">
                <T k="footer.newsletter.text" />
              </p>
            </div>

            <div className="mt-group lg:mt-0" aria-live="polite">
              {state === "sent" ? (
                <p role="status" className="flex items-center gap-3 text-body font-semibold text-surface">
                  <span className="flex size-9 items-center justify-center rounded-full bg-surface text-gehmit">
                    <CheckIcon aria-hidden className="size-5" strokeWidth={2.5} />
                  </span>
                  Inscription enregistrée. À très bientôt.
                </p>
              ) : (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!email.trim()) return
                    setState("sending")
                    try {
                      await apiPost("/api/public/newsletter/subscribe", { email, source: "newsletter" })
                      setState("sent")
                    } catch {
                      setState("error")
                    }
                  }}
                >
                  <label htmlFor="newsletter-email" className="sr-only">
                    Adresse e-mail
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="newsletter-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      aria-describedby={state === "error" ? "newsletter-error" : undefined}
                      className="h-13 min-w-0 shrink-0 rounded-tile bg-surface px-5 sm:flex-1 text-body text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
                    />
                    <button
                      type="submit"
                      disabled={state === "sending"}
                      className="h-13 shrink-0 rounded-tile bg-inverse px-7 text-small font-semibold text-surface transition-[background-color,transform] duration-150 hover:bg-inverse-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface active:scale-[0.97] disabled:opacity-70 motion-reduce:transition-none"
                    >
                      {state === "sending" ? "Envoi…" : "S'inscrire"}
                    </button>
                  </div>
                  {state === "error" && (
                    <p id="newsletter-error" role="alert" className="text-small font-semibold text-surface">
                      Inscription impossible pour le moment. Réessayez plus tard.
                    </p>
                  )}
                </form>
              )}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-block lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="col-span-2 flex flex-col gap-4 lg:col-span-1 lg:gap-5">
              <Link to="/" aria-label="Gehmit — accueil" className="w-fit rounded-sm">
                <Logo variant="full" tone="inverse" className="h-16 lg:h-20" />
              </Link>
              <ul className="flex flex-col gap-1.5 text-small text-surface/80">
                <li>
                  <a href={`mailto:${contact.email}`} className="transition-colors hover:text-surface">
                    {contact.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-surface">
                    {contact.phone}
                  </a>
                </li>
                <li>{contact.city}</li>
              </ul>
            </div>

            <FooterCol title="Le parcours">
              {parcours.flatMap((s) => s.offers).map((o) => (
                <FooterLink key={o.name} to={o.to}>
                  {o.name}
                </FooterLink>
              ))}
            </FooterCol>
            <FooterCol title="Entreprises">
              {forCompanies.map((o) => (
                <FooterLink key={o.name} to={o.to}>
                  {o.name}
                </FooterLink>
              ))}
            </FooterCol>
            <FooterCol title="Gehmit">
              {orgLinks.map((o) => (
                <FooterLink key={o.to} to={o.to}>
                  {o.label}
                </FooterLink>
              ))}
            </FooterCol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-small text-surface/70">
            <span>
              <T k="footer.copyright" />
            </span>
            <span>Mentions légales · Politique de confidentialité</span>
          </div>
        </div>
      </footer>
    </ToneProvider>
  )
}

/** Colonne de liens : repliée (touche pour ouvrir) sur mobile, toujours ouverte sur ordinateur. */
function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <details className="group col-span-2 border-t border-white/15 lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-heading text-small font-bold text-surface [&::-webkit-details-marker]:hidden">
          {title}
          <span aria-hidden className="text-lead leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none">
            +
          </span>
        </summary>
        <div className="flex flex-col pb-3">{children}</div>
      </details>
      <div className="hidden flex-col gap-1 lg:flex">
        <span className="pb-2 font-heading text-small font-bold text-surface">{title}</span>
        {children}
      </div>
    </>
  )
}

function FooterLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="inline-flex min-h-8 items-center text-small text-surface/80 transition-colors hover:text-surface">
      {children}
    </Link>
  )
}
