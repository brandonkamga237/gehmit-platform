import { useState } from "react"
import { openCv } from "@/lib/api"
import type { Candidature, CandidatureStatus } from "@/lib/types"
import { candidateEmail, candidateName, candidatePhone, fieldLabel, fmtDateTime, programLabel, STATUS_META, whatsappLink } from "@/lib/inbox"
import { cn } from "@gehmit/ui/cn"
import { toast } from "@gehmit/ui/components/toast"
import { Button } from "@gehmit/ui/components/button"
import { Label } from "@gehmit/ui/components/label"
import { Textarea } from "@gehmit/ui/components/textarea"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@gehmit/ui/components/sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@gehmit/ui/components/alert-dialog"

/** Détail d'une candidature : statut, triage, réponses au formulaire, note interne. */
/** Ordre de lecture : l'identité et le contact d'abord ; les champs vides ne sont pas affichés. */
const FORM_ORDER = ["prenom", "nom", "email", "tel", "ville", "domaine", "situation", "motivation"]
function formEntries(form: Record<string, unknown>): [string, unknown][] {
  const filled = Object.entries(form).filter(([, v]) => !(v == null || v === "" || (Array.isArray(v) && v.length === 0)))
  const rank = (k: string) => (FORM_ORDER.includes(k) ? FORM_ORDER.indexOf(k) : FORM_ORDER.length)
  return filled.sort(([a], [b]) => rank(a) - rank(b))
}

export function CandidatureDrawer({
  candidature: c,
  triage,
  queueSize,
  onDecide,
  onClose,
  onUpdate,
  onDelete,
}: {
  candidature: Candidature | null
  triage: boolean
  queueSize: number
  onDecide: (status: CandidatureStatus) => void
  onClose: () => void
  onUpdate: (id: string, patch: Record<string, unknown>) => Promise<Candidature | null>
  onDelete: (id: string) => Promise<void>
}) {
  if (!c) return null
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-xl">
        {/* key : une autre candidature (triage) remet la note et la confirmation à neuf, sans rejouer l'ouverture. */}
        <DrawerContent
          key={c.id}
          candidature={c}
          triage={triage}
          queueSize={queueSize}
          onDecide={onDecide}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      </SheetContent>
    </Sheet>
  )
}

function DrawerContent({
  candidature: c,
  triage,
  queueSize,
  onDecide,
  onUpdate,
  onDelete,
}: {
  candidature: Candidature
  triage: boolean
  queueSize: number
  onDecide: (status: CandidatureStatus) => void
  onUpdate: (id: string, patch: Record<string, unknown>) => Promise<Candidature | null>
  onDelete: (id: string) => Promise<void>
}) {
  const [note, setNote] = useState(c.note ?? "")
  const [savingNote, setSavingNote] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const email = candidateEmail(c)
  const phone = candidatePhone(c)
  const wa = whatsappLink(phone)
  const status = STATUS_META[c.status ?? "new"]
  const allowed = c.allowedStatuses ?? []
  /** Hors triage, la décision enregistre seulement ; en triage, elle passe aussi à la candidature suivante. */
  const decide = (next: CandidatureStatus) => (triage ? onDecide(next) : void onUpdate(c.id, { status: next }))
  const contact =
    "inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-line-strong bg-card px-3 text-small font-semibold text-ink transition-colors hover:border-ink active:bg-surface-tint"

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader className="border-b pr-14 pb-4">
        <SheetTitle className="text-xl leading-tight">{candidateName(c)}</SheetTitle>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink-muted">
          <span className={cn("rounded-lg px-2.5 py-0.5 text-caption font-semibold", status.cls)}>{status.label}</span>
          {programLabel(c.program)} · reçue le {fmtDateTime(c.createdAt)}
        </p>
        {triage && (
          <p className="text-caption font-semibold text-gehmit">
            Mode triage : {queueSize} nouvelle{queueSize > 1 ? "s" : ""} restante{queueSize > 1 ? "s" : ""}
          </p>
        )}
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
        {/* Contacter : un toucher suffit */}
        {(phone || email) && (
          <div className="flex flex-wrap gap-2">
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className={contact}>
                Appeler
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={contact}>
                WhatsApp<span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className={contact}>
                E-mail
              </a>
            )}
          </div>
        )}

        {/* Données du formulaire */}
        <dl className="flex flex-col gap-2.5 rounded-lg border p-4">
          {formEntries(c.form).map(([k, v]) => (
            <div key={k} className="grid grid-cols-1 gap-0.5 text-small sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-3">
              <dt className="font-semibold text-ink-muted sm:text-ink">{fieldLabel(k)}</dt>
              {k === "cvUrl" && typeof v === "string" && v ? (
                <dd>
                  <button
                    type="button"
                    onClick={() =>
                      openCv(v).catch((e: Error) =>
                        toast.add({ title: "Ouverture du CV impossible", description: e.message })
                      )
                    }
                    className="font-medium text-primary underline underline-offset-2"
                  >
                    Ouvrir le CV
                  </button>
                </dd>
              ) : (
                <dd className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {Array.isArray(v) ? v.join(", ") : String(v ?? "—")}
                </dd>
              )}
            </div>
          ))}
        </dl>

        {/* Note interne */}
        <div className="flex flex-col gap-1.5">
          <Label>Note interne (visible uniquement par l'équipe)</Label>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. Profil intéressant, à rappeler la semaine prochaine…"
            rows={3}
          />
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={savingNote || note === (c.note ?? "")}
            onClick={async () => {
              setSavingNote(true)
              await onUpdate(c.id, { note })
              setSavingNote(false)
            }}
          >
            {savingNote ? "Enregistrement…" : "Enregistrer la note"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t pt-3">
          <Button variant="ghost" size="sm" onClick={() => void onUpdate(c.id, { readFlag: !c.readFlag })}>
            {c.readFlag ? "Marquer non lue" : "Marquer lue"}
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setConfirmDelete(true)}>
            Supprimer
          </Button>
        </div>
      </div>

      {/* Décision : toujours à portée du pouce, sans défiler */}
      <div className="flex shrink-0 flex-wrap gap-2 border-t bg-popover px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {allowed.includes("accepted") && (
          <Button className="h-11 flex-1" onClick={() => decide("accepted")}>
            Retenir
          </Button>
        )}
        {allowed.includes("rejected") && (
          <Button variant="outline" className="h-11 flex-1" onClick={() => decide("rejected")}>
            Ne pas retenir
          </Button>
        )}
        {allowed.includes("in_progress") && (
          <Button variant="outline" className="h-11 flex-1" onClick={() => decide("in_progress")}>
            Mettre en cours
          </Button>
        )}
        {allowed.includes("archived") && (
          <Button variant="ghost" className="h-11" onClick={() => decide("archived")}>
            Archiver
          </Button>
        )}
      </div>

      {/* Confirmation de suppression */}
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette candidature ?</AlertDialogTitle>
            <AlertDialogDescription>
              La candidature de {candidateName(c)} ({programLabel(c.program)}) sera
              définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmDelete(false)
                void onDelete(c.id)
              }}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
