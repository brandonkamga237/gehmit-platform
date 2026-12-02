import { MessageCircleIcon } from "@gehmit/ui/icons"
import { useWhatsappUrl } from "@/lib/site-content"

/** Bouton flottant (bureau) : message WhatsApp direct. Sur mobile, WhatsApp est l'onglet « Écrire » de la barre du bas. */
export function WhatsAppButton() {
  const whatsappUrl = useWhatsappUrl()
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter avec nous sur WhatsApp"
      title="Discuter avec nous sur WhatsApp"
      className="fixed right-5 bottom-5 z-50 hidden size-13 items-center justify-center rounded-full bg-gehmit text-surface shadow-lg transition-transform hover:scale-105 hover:bg-gehmit-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:right-6 lg:bottom-6 lg:flex"
    >
      <MessageCircleIcon className="size-6" strokeWidth={1.8} />
    </a>
  )
}
