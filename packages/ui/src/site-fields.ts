/**
 * Registre des textes et images du site public modifiables depuis l'onglet
 * « Site » du back office. C'est la source unique : le site y lit les valeurs
 * d'origine, le back office y lit les libellés, l'emplacement et l'impact de
 * chaque champ.
 *
 * - Une clé identifie un champ pour toujours (« home.hero.title ») : la
 *   renommer, c'est perdre la valeur enregistrée.
 * - Dans un texte, `*mot*` met le mot en couleur de marque.
 * - Une image a pour valeur d'origine le nom d'une photo embarquée dans le
 *   site ; une fois modifiée, sa valeur est l'adresse d'une image de la médiathèque.
 * - Sans valeur enregistrée, le champ garde sa valeur d'origine.
 */

export type SiteFieldKind = "text" | "longtext" | "image"

export interface SitePage {
  id: string
  label: string
  /** Adresse de la page sur le site public. */
  path: string
}

export interface SiteField {
  key: string
  /** Page où le champ est modifié ; « all » pour un bloc présent sur toutes les pages. */
  page: string
  /** Zone de la page, dans l'ordre d'apparition. */
  section: string
  label: string
  kind: SiteFieldKind
  /** Texte d'origine, ou nom de la photo embarquée pour une image. */
  default: string
  /** Longueur maximale conseillée. */
  max?: number
  /** Autres endroits du site où ce champ apparaît (impact d'une modification). */
  alsoOn?: string
  hint?: string
}

export const SITE_PAGES: SitePage[] = [
  { id: "home", label: "Accueil", path: "/" },
  { id: "about", label: "À propos", path: "/a-propos" },
  { id: "programmes", label: "Programmes", path: "/programmes" },
  { id: "donate", label: "Don", path: "/don" },
  { id: "contact", label: "Contact", path: "/contact" },
]

const ACCENT_HINT = "Entourez un mot de * pour le mettre en couleur : Former, *inspirer*."

function text(page: string, section: string, key: string, label: string, def: string, extra: Partial<SiteField> = {}): SiteField {
  return { key, page, section, label, kind: "text", default: def, max: 120, ...extra }
}
function long(page: string, section: string, key: string, label: string, def: string, extra: Partial<SiteField> = {}): SiteField {
  return { key, page, section, label, kind: "longtext", default: def, max: 400, ...extra }
}
function image(page: string, section: string, key: string, label: string, photo: string, extra: Partial<SiteField> = {}): SiteField {
  return { key, page, section, label, kind: "image", default: photo, ...extra }
}

const stats: [string, string][] = [
  ["200+", "Étudiants encadrés"],
  ["20+", "Reconversions"],
  ["100+", "Stages et emplois"],
  ["50+", "Formations"],
]
const equivalences: [string, string][] = [
  ["10 000 F", "Une séance de mentorat"],
  ["50 000 F", "Une place en formation"],
  ["200 000 F", "Un séminaire d'orientation"],
]

export const SITE_FIELDS: SiteField[] = [
  // ── Accueil ────────────────────────────────────────────────────────────
  text("home", "Bandeau d'accueil", "home.hero.title", "Titre principal", "Former, inspirer, *connecter* les talents du numérique.", { max: 90, hint: ACCENT_HINT }),
  long("home", "Bandeau d'accueil", "home.hero.text", "Texte d'introduction", "Orientation, formation et accompagnement jusqu'au premier emploi dans le numérique. La plupart de nos programmes sont gratuits.", { max: 220 }),
  text("home", "Bandeau d'accueil", "home.hero.cta1", "Bouton principal", "Trouver mon programme", { max: 30, hint: "Mène à la page Programmes." }),
  text("home", "Bandeau d'accueil", "home.hero.cta2", "Lien secondaire", "Je recrute un talent", { max: 30, hint: "Mène à la page Recruter un développeur." }),
  image("home", "Bandeau d'accueil", "home.hero.photo", "Photo du bandeau", "seminaire-public", { hint: "Photo plein cadre, de préférence en paysage et lumineuse : le bandeau est assombri par-dessus." }),
  ...stats.flatMap(([value, label], i) => [
    text("home", "Chiffres clés", `stats.${i + 1}.value`, `Chiffre ${i + 1}`, value, { max: 10, alsoOn: "Notre impact (registre de chiffres)", hint: "Un nombre court, avec son signe : 200+, 95 %." }),
    text("home", "Chiffres clés", `stats.${i + 1}.label`, `Légende du chiffre ${i + 1}`, label, { max: 40, alsoOn: "Notre impact (registre de chiffres)" }),
  ]),
  text("home", "Sur le terrain", "home.field.title", "Titre de la section", "Sur le terrain, *pas seulement en ligne*", { max: 80, hint: ACCENT_HINT }),
  long("home", "Témoignage", "home.testimonial.quote", "Citation", "Lors d'une période difficile, j'ai eu la chance de bénéficier des conseils avisés de Gehmit, qui m'ont permis de mieux orienter mes études en informatique.", { max: 300 }),
  text("home", "Témoignage", "home.testimonial.name", "Nom de la personne", "Michelle Gouet", { max: 50 }),
  text("home", "Témoignage", "home.testimonial.place", "Provenance", "Cameroun", { max: 50 }),
  image("home", "Témoignage", "home.testimonial.photo", "Photo associée", "seminaire-echange", { hint: "Format paysage 4:3. Ajoutez une photo de la personne si elle y consent." }),
  text("home", "Entreprises", "home.recruit.title", "Titre de la carte", "Vous recrutez ?", { max: 40 }),
  long("home", "Entreprises", "home.recruit.text", "Texte de la carte", "Des profils formés et suivis, sans commission.", { max: 140 }),
  image("home", "Entreprises", "home.recruit.photo", "Photo de la carte", "paei-2026-entretien", { hint: "Format paysage 16:9." }),
  text("home", "Don", "home.donate.title", "Titre de la carte", "Un don finance un accompagnement.", { max: 70 }),
  long("home", "Don", "home.donate.text", "Texte de la carte", "Mobile Money, carte ou virement.", { max: 140 }),
  ...equivalences.flatMap(([amount, label], i) => [
    text("home", "Don", `donate.equiv.${i + 1}.amount`, `Montant ${i + 1}`, amount, { max: 14, alsoOn: "Page Don", hint: "Montant avec son unité : 10 000 F." }),
    text("home", "Don", `donate.equiv.${i + 1}.label`, `Ce que finance le montant ${i + 1}`, label, { max: 50, alsoOn: "Page Don" }),
  ]),

  // ── À propos ───────────────────────────────────────────────────────────
  text("about", "En-tête", "about.hero.title", "Titre de la page", "Réduire la part de *hasard* dans une carrière tech.", { max: 90, hint: ACCENT_HINT }),
  long("about", "En-tête", "about.hero.lede", "Phrase d'introduction", "Organisation à but non lucratif basée à Douala : nous informons, formons et orientons les jeunes vers les métiers du numérique, et facilitons leur insertion.", { max: 220 }),
  text("about", "Pourquoi Gehmit", "about.why.title", "Titre de la section", "Pourquoi Gehmit existe", { max: 60 }),
  text("about", "Pourquoi Gehmit", "about.why.lead", "Phrase d'accroche", "Le numérique crée des emplois plus vite qu'il ne crée de repères.", { max: 110 }),
  long("about", "Pourquoi Gehmit", "about.why.text", "Explication", "En Afrique centrale, les jeunes découvrent rarement l'étendue des métiers, et avancent souvent seuls. Nous leur présentons des professionnels, un cadre de formation et un réseau d'entreprises.", { max: 320 }),
  image("about", "Pourquoi Gehmit", "about.why.photo", "Photo de la section", "seminaire-intervenant", { hint: "Format paysage 4:3." }),
  text("about", "Les trois verbes", "about.methods.title", "Titre de la section", "Trois verbes, une méthode", { max: 60 }),
  long("about", "Les trois verbes", "about.method1.text", "Former : explication", "Des sessions courtes et pratiques, animées par des professionnels en exercice.", { max: 140 }),
  long("about", "Les trois verbes", "about.method2.text", "Inspirer : explication", "Rendre lisibles les métiers et leurs débouchés réels, en entreprise.", { max: 140 }),
  long("about", "Les trois verbes", "about.method3.text", "Connecter : explication", "Mentorat, stages et mise en relation avec les entreprises partenaires.", { max: 140 }),
  text("about", "Pour finir", "about.cta1.title", "Carte 1 : titre", "Vous cherchez votre voie ?", { max: 50 }),
  long("about", "Pour finir", "about.cta1.text", "Carte 1 : texte", "Le parcours commence où vous en êtes : orientation, formation, accompagnement ou insertion.", { max: 160 }),
  text("about", "Pour finir", "about.cta2.title", "Carte 2 : titre", "Entreprises et institutions", { max: 50 }),
  long("about", "Pour finir", "about.cta2.text", "Carte 2 : texte", "Stages, mécénat de compétences, matériel ou salles : aucune façon de contribuer n'exige un budget.", { max: 160 }),

  // ── Programmes ─────────────────────────────────────────────────────────
  text("programmes", "En-tête", "programmes.hero.title", "Titre de la page", "Quatre étapes, *une seule direction*.", { max: 80, hint: ACCENT_HINT }),
  long("programmes", "En-tête", "programmes.hero.lede", "Phrase d'introduction", "Commencez par l'étape qui vous ressemble. Candidature directe, sans compte, et le plus souvent gratuite.", { max: 200 }),
  long("programmes", "Étapes du parcours", "programmes.stage.orienter.text", "S'orienter : description", "Comprendre les métiers du numérique et choisir une voie.", { max: 110, alsoOn: "Frise du parcours, en bas de chaque fiche programme" }),
  long("programmes", "Étapes du parcours", "programmes.stage.former.text", "Se former : description", "Acquérir les compétences, en sessions courtes et pratiques.", { max: 110, alsoOn: "Frise du parcours, en bas de chaque fiche programme" }),
  long("programmes", "Étapes du parcours", "programmes.stage.accompagner.text", "Être accompagné : description", "Un professionnel à vos côtés, le temps qu'il faut.", { max: 110, alsoOn: "Frise du parcours, en bas de chaque fiche programme" }),
  long("programmes", "Étapes du parcours", "programmes.stage.inserer.text", "S'insérer : description", "Du premier projet au premier emploi.", { max: 110, alsoOn: "Frise du parcours, en bas de chaque fiche programme" }),

  // ── Don ────────────────────────────────────────────────────────────────
  text("donate", "En-tête", "donate.hero.title", "Titre de la page", "Un don finance *un accompagnement*.", { max: 70, hint: ACCENT_HINT }),
  image("donate", "Ce que finance un don", "donate.photo", "Photo de la page", "paei-2024-groupe", { hint: "Format paysage 16:10." }),
  long("donate", "Formulaire de don", "donate.notice", "Message au-dessus du formulaire", "Le paiement en ligne arrive bientôt. En attendant, choisissez votre don : l'équipe vous envoie les coordonnées de paiement et votre reçu.", { max: 240, hint: "À mettre à jour dès que le paiement en ligne est disponible." }),
  text("donate", "Pour finir", "donate.inkind.title", "Don en nature : titre", "Don en nature ou partenariat", { max: 60 }),
  long("donate", "Pour finir", "donate.inkind.text", "Don en nature : texte", "Matériel informatique, mise à disposition de locaux, mécénat de compétences.", { max: 160 }),

  // ── Contact ────────────────────────────────────────────────────────────
  text("contact", "En-tête", "contact.hero.title", "Titre de la page", "Écrivez-*nous*.", { max: 50, hint: ACCENT_HINT }),
  text("contact", "En-tête", "contact.hero.lede", "Phrase d'introduction", "Réponse sous 48 heures ouvrées. WhatsApp reste le plus direct.", { max: 120 }),
  text("contact", "Coordonnées", "contact.info.email", "Adresse e-mail", "info.gehmit@gmail.com", { max: 80, alsoOn: "Pied de page, menu mobile, page À propos" }),
  text("contact", "Coordonnées", "contact.info.phone", "Téléphone", "+237 671 13 02 66", { max: 24, alsoOn: "Pied de page, menu mobile" }),
  text("contact", "Coordonnées", "contact.info.city", "Adresse", "Douala, Cameroun", { max: 60, alsoOn: "Pied de page" }),
  text("contact", "Coordonnées", "contact.info.whatsapp", "Numéro WhatsApp", "237671130266", { max: 16, alsoOn: "Bouton WhatsApp de toutes les pages, page Don", hint: "Chiffres uniquement, avec l'indicatif pays et sans +, ex. 237671130266." }),

  // ── Sur toutes les pages ───────────────────────────────────────────────
  text("all", "Pied de page", "footer.newsletter.title", "Lettre d'information : titre", "Ne manquez plus un appel à candidature.", { max: 70 }),
  text("all", "Pied de page", "footer.newsletter.text", "Lettre d'information : texte", "Une lettre par mois : sessions, dates limites, événements.", { max: 100 }),
  text("all", "Pied de page", "footer.copyright", "Mention de bas de page", "© 2026 Gehmit · Ensemble vers l'excellence numérique", { max: 100 }),
]

const byKey = new Map(SITE_FIELDS.map((f) => [f.key, f]))

export const fieldByKey = (key: string): SiteField | undefined => byKey.get(key)

/** Champs d'une page, puis ceux présents sur toutes les pages. */
export const fieldsOfPage = (pageId: string): SiteField[] => [
  ...SITE_FIELDS.filter((f) => f.page === pageId),
  ...SITE_FIELDS.filter((f) => f.page === "all"),
]

export const pageOfPath = (pathname: string): SitePage | undefined =>
  SITE_PAGES.find((p) => (p.path === "/" ? pathname === "/" : pathname === p.path || pathname.startsWith(p.path + "/")))

/** Texte brut d'une valeur (sans les * d'accent). */
export const plain = (value: string) => value.replace(/\*([^*]+)\*/g, "$1")
