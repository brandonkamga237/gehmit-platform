import { useState } from "react"
import { MailIcon, MessageCircleIcon } from "@gehmit/ui/icons"
import { cn } from "@gehmit/ui/cn"
import { useContact, useWhatsappUrl } from "@/lib/site-content"
import { usePageMeta } from "@/lib/seo"
import { Container, Section } from "@/components/site/section"
import { Heading } from "@/components/site/heading"
import { ArrowLink } from "@/components/site/cta"
import { ctaVariants } from "@/components/site/cta-variants"
import { Breadcrumb } from "@/components/site/page-header"
import { SitePhoto, T } from "@/components/site/editable"
import { Input } from "@gehmit/ui/components/input"
import { ChoiceGroup, Field, inputCls } from "@/components/site/form"

const amounts = [5_000, 10_000, 50_000]
const methods = ["Mobile Money", "Carte bancaire", "Virement bancaire"]
const frequencies = ["Une fois", "Chaque mois"]

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f/g, " ")

/**
 * Le paiement en ligne n'est pas encore branché : la page recueille l'intention
 * (montant, fréquence, moyen) et la transmet à l'équipe par WhatsApp ou e-mail,
 * qui renvoie les coordonnées de paiement et le reçu. Rien n'est présenté comme
 * encaissé.
 */
export function DonatePage() {
  const contact = useContact()
  const whatsappUrl = useWhatsappUrl()
  usePageMeta("Faire un don", "Soutenez la prochaine promotion Gehmit : Mobile Money, carte ou virement.")
  const [amount, setAmount] = useState<number | "other">(10_000)
  const [custom, setCustom] = useState("")
  const [frequency, setFrequency] = useState(frequencies[0])
  const [method, setMethod] = useState(methods[0])

  const total = amount === "other" ? Number(custom.replace(/\D/g, "")) || 0 : amount
  const message = `Bonjour, je souhaite faire un don de ${fmt(total)} FCFA${
    frequency === "Chaque mois" ? " par mois" : ""
  } par ${method}. Pouvez-vous m'indiquer les coordonnées de paiement ?`
  const waLink = `${whatsappUrl}?text=${encodeURIComponent(message)}`
  const mailLink = `mailto:${contact.email}?subject=${encodeURIComponent("Don à Gehmit")}&body=${encodeURIComponent(message)}`

  return (
    <div className="flex flex-col">
      <section className="bg-surface-alt">
        <Container className="grid items-start gap-block pt-4 pb-block lg:grid-cols-12 lg:pt-5">
          {/* Ce que finance un don */}
          <div className="flex flex-col gap-group lg:col-span-6">
            <Breadcrumb trail={[{ label: "Accueil", to: "/" }, { label: "Faire un don" }]} />
            <h1 className="font-heading text-h1 font-bold text-ink text-balance">
              <T k="donate.hero.title" />
            </h1>
            <dl className="flex flex-col border-t border-line-strong">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                  <dt className="text-body text-ink/80">
                    <T k={`donate.equiv.${n}.label`} />
                  </dt>
                  <dd className="tnum font-heading text-h3 font-bold text-ink">
                    <T k={`donate.equiv.${n}.amount`} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="aspect-[16/10] overflow-hidden rounded-card bg-line">
              <SitePhoto k="donate.photo" alt="" sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          </div>

          {/* Intention de don */}
          <div className="flex flex-col gap-group rounded-card bg-surface p-6 shadow-hairline sm:p-9 lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8">
            <p className="rounded-tile bg-surface-tint px-4 py-3 text-small text-ink/85">
              <T k="donate.notice" />
            </p>

            <Field label="Montant (FCFA)" as="div">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {amounts.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={amount === a}
                    onClick={() => setAmount(a)}
                    className={cn(
                      "tnum h-[52px] rounded-tile border text-body font-semibold transition-colors",
                      amount === a ? "border-gehmit bg-gehmit text-surface" : "border-line-strong bg-surface text-ink hover:border-ink"
                    )}
                  >
                    {fmt(a)}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={amount === "other"}
                  onClick={() => setAmount("other")}
                  className={cn(
                    "h-[52px] rounded-tile border text-body font-semibold transition-colors",
                    amount === "other" ? "border-gehmit bg-gehmit text-surface" : "border-line-strong bg-surface text-ink hover:border-ink"
                  )}
                >
                  Autre
                </button>
              </div>
              {amount === "other" && (
                <Input
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder="Montant en FCFA"
                  inputMode="numeric"
                  aria-label="Montant libre en FCFA"
                  className={cn(inputCls, "tnum")}
                />
              )}
            </Field>

            <Field label="Fréquence" as="div">
              <ChoiceGroup options={frequencies} value={frequency} onChange={setFrequency} />
            </Field>

            <Field label="Moyen de paiement" as="div" hint={method === "Mobile Money" ? "MTN et Orange." : undefined}>
              <ChoiceGroup options={methods} value={method} onChange={setMethod} />
            </Field>

            <div className="flex flex-col gap-4 border-t border-line pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-body text-ink-muted">Votre don{frequency === "Chaque mois" ? " / mois" : ""}</span>
                <span className="tnum font-heading text-h2 font-bold text-ink">{fmt(total)} FCFA</span>
              </div>
              <a
                href={total > 0 ? waLink : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={total <= 0}
                className={cn(ctaVariants({ variant: "donate" }), "w-full text-body")}
              >
                <MessageCircleIcon aria-hidden className="size-5" />
                Finaliser sur WhatsApp
              </a>
              <a
                href={total > 0 ? mailLink : undefined}
                aria-disabled={total <= 0}
                className={cn(
                  "flex h-12 items-center justify-center gap-2.5 rounded-tile border border-ink/25 text-small font-semibold text-ink transition-colors hover:border-ink",
                  total <= 0 && "pointer-events-none opacity-50"
                )}
              >
                <MailIcon aria-hidden className="size-4" />
                Ou par e-mail
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* Don en nature */}
      <Section bg="inverse" compact className="flex flex-wrap items-center justify-between gap-group">
        <div className="flex flex-col gap-1.5">
          <Heading as="h3">
            <T k="donate.inkind.title" />
          </Heading>
          <span className="text-body text-surface/85">
            <T k="donate.inkind.text" />
          </span>
        </div>
        <ArrowLink to="/partenaire" className="text-body">Devenir partenaire</ArrowLink>
      </Section>
    </div>
  )
}
