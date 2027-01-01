import { cloneElement, createContext, isValidElement, useContext, useId, type ReactElement, type ReactNode } from "react"
import { CheckIcon, CircleAlertIcon, FileTextIcon } from "@gehmit/ui/icons"
import { motion } from "motion/react"
import { cn } from "@gehmit/ui/cn"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gehmit/ui/components/select"
import { Heading } from "@/components/site/heading"
import { focusFirstInvalid } from "@/lib/focus"
import { useContact } from "@/lib/site-content"

/** Champs de formulaire du site : 16 px minimum (pas de zoom iOS), angles nets. */
export const inputCls =
  "h-12 rounded-tile border-line-strong bg-surface px-3.5 text-body text-ink placeholder:text-ink-faint focus-visible:border-gehmit focus-visible:ring-3 focus-visible:ring-gehmit/15"

export const textareaCls =
  "min-h-[120px] rounded-tile border-line-strong bg-surface p-3.5 text-body text-ink placeholder:text-ink-faint focus-visible:border-gehmit focus-visible:ring-3 focus-visible:ring-gehmit/15"

/** Libellé et description du champ en cours : lus par les contrôles qui ne sont pas des <input> natifs. */
const FieldContext = createContext<{ labelId?: string; describedBy?: string }>({})

/**
 * Libellé + champ + aide ou erreur. Rendu en <label> pour associer le libellé
 * au champ ; `as="div"` quand le contenu contient déjà un <label> (fichier)
 * ou plusieurs contrôles (groupe de choix) : le bloc devient alors un groupe nommé.
 * Le message (aide ou erreur) est relié au contrôle par `aria-describedby`.
 */
export function Field({
  label,
  error,
  hint,
  optional,
  as = "label",
  className,
  children,
}: {
  label: string
  error?: string
  hint?: string
  optional?: boolean
  as?: "label" | "div"
  className?: string
  children: ReactNode
}) {
  const Tag = as
  const uid = useId()
  const labelId = `${uid}-label`
  const messageId = `${uid}-message`
  const describedBy = error || hint ? messageId : undefined
  const control =
    as === "label" && isValidElement(children) && typeof children.type !== "symbol"
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          "aria-describedby": describedBy,
          ...(error ? { "aria-invalid": true } : {}),
        })
      : children
  return (
    <FieldContext value={{ labelId, describedBy }}>
      <Tag
        className={cn("flex flex-col gap-2", className)}
        data-invalid={error ? "true" : undefined}
        {...(as === "div" ? { role: "group", "aria-labelledby": labelId, "aria-describedby": describedBy } : {})}
      >
        <span id={labelId} className="flex items-baseline justify-between gap-3 text-small font-semibold text-ink">
          {label}
          {optional && <span className="text-caption font-normal text-ink-muted">Facultatif</span>}
        </span>
        {control}
        {error ? (
          <span id={messageId} role="alert" className="flex items-center gap-1.5 text-small text-soon-text">
            <CircleAlertIcon aria-hidden className="size-3.5 shrink-0" />
            {error}
          </span>
        ) : hint ? (
          <span id={messageId} className="text-small text-ink-muted">
            {hint}
          </span>
        ) : null}
      </Tag>
    </FieldContext>
  )
}

/** Liste déroulante au style des champs. */
export function SelectField({
  value,
  onChange,
  options,
  invalid,
  placeholder = "Sélectionner",
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  invalid?: boolean
  placeholder?: string
}) {
  const { labelId, describedBy } = useContext(FieldContext)
  return (
    <Select value={value} onValueChange={(v) => onChange(v as string)}>
      <SelectTrigger
        aria-invalid={invalid}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className={cn(inputCls, "w-full justify-between")}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Choix exclusifs présentés comme des boutons (profil, type…). */
export function ChoiceGroup({
  options,
  value,
  onChange,
  multiple = false,
}: {
  options: string[]
  value: string | string[]
  onChange: (v: string) => void
  multiple?: boolean
}) {
  const { labelId, describedBy } = useContext(FieldContext)
  const selected = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o)
  // Choix exclusif : un seul arrêt au clavier (le choisi, sinon le premier), flèches pour changer.
  const stop = Math.max(0, options.findIndex(selected))
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (multiple) return
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (i + step + options.length) % options.length
    onChange(options[next])
    e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }
  return (
    <div
      className="flex flex-wrap gap-2"
      role={multiple ? "group" : "radiogroup"}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
    >
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          role={multiple ? "checkbox" : "radio"}
          aria-checked={selected(o)}
          tabIndex={multiple || i === stop ? 0 : -1}
          onClick={() => onChange(o)}
          onKeyDown={(e) => onKey(e, i)}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 rounded-pill border px-5 text-small transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none",
            selected(o)
              ? "border-gehmit bg-gehmit font-semibold text-surface"
              : "border-line-strong bg-surface text-ink hover:border-ink"
          )}
        >
          {selected(o) && <CheckIcon aria-hidden className="size-3.5" strokeWidth={2.5} />}
          {o}
        </button>
      ))}
    </div>
  )
}

/** Pied de formulaire : rappel à gauche, action à droite, erreur d'envoi dessous. */
export function FormFooter({
  note,
  error,
  children,
}: {
  note?: ReactNode
  error?: boolean
  children: ReactNode
}) {
  const contact = useContact()
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {note ? <span className="text-small text-ink-muted">{note}</span> : <span />}
        {children}
      </div>
      {error && (
        <span role="alert" className="flex items-start gap-1.5 text-small text-soon-text">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          Envoi impossible pour le moment. Vérifiez votre connexion, ou écrivez-nous à{" "}
          {contact.email}.
        </span>
      )}
    </div>
  )
}

/** Confirmation après envoi : ce qui a été reçu et ce qui va se passer. */
export function FormSuccess({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-4 rounded-card border-t-4 border-gehmit bg-surface p-7 sm:p-9"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-gehmit text-surface">
        <CheckIcon className="size-5" strokeWidth={2.5} />
      </span>
      <span className="font-heading text-h2 font-bold text-ink">{title}</span>
      <div className="max-w-xl text-body text-ink-muted">{children}</div>
    </motion.div>
  )
}

/** Panneau blanc qui porte un formulaire. */
export function FormPanel({ onSubmit, children }: { onSubmit: (e: React.FormEvent<HTMLFormElement>) => void; children: ReactNode }) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        const form = e.currentTarget
        onSubmit(e)
        focusFirstInvalid(form)
      }}
      className="flex flex-col gap-4 rounded-card bg-surface p-4 shadow-hairline sm:gap-group sm:p-9"
    >
      {children}
    </form>
  )
}

/** Petit récapitulatif clé/valeur (encart latéral des formulaires). */
export function Recap({ title, eyebrow, rows, children }: { title: string; eyebrow: string; rows: [string, string][]; children?: ReactNode }) {
  return (
    <aside className="flex flex-col gap-4 rounded-card bg-inverse p-7 text-surface lg:sticky lg:top-24">
      <span className="text-small text-surface/75">{eyebrow}</span>
      <span className="font-heading text-h3 font-bold">{title}</span>
      <dl className="flex flex-col border-t border-white/10">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-3 text-small">
            <dt className="text-surface/75">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {children ? <div className="text-small text-surface/80">{children}</div> : null}
    </aside>
  )
}


/** Section « formulaire + récapitulatif » des pages d'offre. */
export function FormSection({
  id,
  title,
  text,
  aside,
  children,
}: {
  id: string
  title: ReactNode
  text?: ReactNode
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 bg-surface-alt">
      <div className="mx-auto grid w-full max-w-page items-start gap-block px-gutter py-section lg:grid-cols-12">
        <div className="flex flex-col gap-group lg:col-span-7">
          <div className="flex flex-col gap-3">
            <Heading>
              {title}
            </Heading>
            {text ? <p className="max-w-xl text-body text-ink-muted">{text}</p> : null}
          </div>
          {children}
        </div>
        {aside ? <div className="lg:col-span-4 lg:col-start-9">{aside}</div> : null}
      </div>
    </section>
  )
}

/** Sélection d'un CV PDF (2 Mo max). */
export function CvInput({ name, onChange }: { name?: string; onChange: (f: File | null, error?: string) => void }) {
  return (
    <label className="flex h-12 cursor-pointer items-center justify-between rounded-sm border border-dashed border-line-strong bg-surface px-3.5 text-body transition-colors hover:border-gehmit focus-within:border-gehmit">
      <span className={name ? "text-ink" : "text-ink-muted"}>{name || "Choisir un fichier PDF"}</span>
      <FileTextIcon className="size-4 text-ink-faint" />
      <input
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null
          if (f && f.size > 2 * 1024 * 1024) onChange(null, "Le fichier dépasse 2 Mo.")
          else onChange(f)
        }}
      />
    </label>
  )
}
