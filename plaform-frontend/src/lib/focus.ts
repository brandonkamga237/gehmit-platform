/**
 * Focus sur le premier champ en erreur après une soumission refusée : un
 * utilisateur clavier ou lecteur d'écran arrive sur ce qu'il doit corriger.
 */
export function focusFirstInvalid(form: HTMLElement | null) {
  requestAnimationFrame(() => {
    const el =
      form?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      form?.querySelector<HTMLElement>('[data-invalid="true"] [role="radio"], [data-invalid="true"] input, [data-invalid="true"] button')
    el?.focus()
  })
}
