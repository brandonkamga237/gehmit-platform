/** Navigation validée dans le document de refonte (août 2026). */
export const navItems = [
  { label: "Accueil", to: "/" },
  { label: "À propos", to: "/a-propos" },
  { label: "Programmes", to: "/programmes", menu: true },
  { label: "Solutions", to: "/solutions" },
  { label: "Notre impact", to: "/notre-impact" },
  { label: "Événements", to: "/evenements" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
]

/** Routes rattachées à « Programmes » pour l'état actif du menu. */
export const programRoutes = ["/programmes", "/formations", "/caravanes", "/junior-builders", "/rencontre-challenge", "/candidature"]

/** Routes rattachées à la voie entreprises. */
export const companyRoutes = ["/louer-developpeur", "/partenaire"]

/** Liens secondaires du menu mobile (le reste est dans la barre d'onglets et le parcours). */
export const secondaryLinks = [
  { label: "À propos", to: "/a-propos" },
  { label: "Notre impact", to: "/notre-impact" },
  { label: "Événements", to: "/evenements" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
]
