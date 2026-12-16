import type { Formation, FormationCategory } from "@/types";
import { supabase } from "@/lib/supabase";

/**
 * Catalogue 2027 — repris de la brochure « Formations 2027 » de Hors Champ Formation.
 * Un prix, une durée et un rythme par formation ; les tarifs sont nets de taxes.
 *
 * PRIX : champ `price` (en euros), et `priceLabel` quand il y a plusieurs tarifs.
 * Sans `price` → affichage « Nous consulter ».
 *
 * Le site lit d'abord la base Supabase ; ce fichier sert de secours et de source pour
 * `scripts/sync-formations.mjs`. FORMATIONS_SOURCE=local force ce fichier (test en local).
 */

const COMMON = {
  format: "Présentiel",
  location: "Paris",
  place: "Studio GUMP, 9 rue Victor Segalen, 75020 Paris",
  accessDelay:
    "Inscription après un premier échange, jusqu'à 15 jours avant la session. Dates et horaires précis dans la convocation.",
  accessibility:
    "Studio accessible aux personnes à mobilité réduite, sur demande préalable. Notre référent handicap étudie vos besoins en amont et les adaptations possibles : contactez-nous avant votre inscription.",
  methods: [
    "Formation majoritairement pratique : apports théoriques courts, exercices et mises en situation au studio.",
    "Travail sur un projet, en petit groupe.",
    "Matériel professionnel au Studio GUMP, à Paris.",
    "Formateurs en activité, qui exercent le métier qu'ils enseignent.",
  ],
};

const COMPUTER = "Savoir utiliser un ordinateur.";
const NONE = "Aucun.";

/** Évaluation : celle de la formation, puis le cadre commun décrit dans la brochure. */
const evaluation = (finalProject: string) => [
  finalProject,
  "Positionnement à l'entrée, exercices évalués par le formateur, grille d'acquis au début et à la fin.",
  "Attestation de fin de formation remise à chacun.",
];

const GUMP = {
  tournage: { image: "/gump/studio-gump-paris-plateau-fond-vert.webp", imageAlt: "Plateau de tournage avec cyclorama et grill de projecteurs au Studio GUMP, Paris 20e" },
  montage: { image: "/gump/studio-gump-paris-salle-montage.webp", imageAlt: "Salle de montage équipée au Studio GUMP, Paris 20e" },
  etalonnage: { image: "/gump/studio-gump-paris-salle-etalonnage-projection.webp", imageAlt: "Salle d'étalonnage avec projection au Studio GUMP, Paris 20e" },
  projection: { image: "/gump/studio-gump-paris-salle-projection.webp", imageAlt: "Salle de projection au Studio GUMP, Paris 20e" },
  son: { image: "/gump/studio-gump-paris-studio-son.webp", imageAlt: "Studio son traité acoustiquement au Studio GUMP, Paris 20e" },
  salle: { image: "/gump/studio-gump-paris-espace-de-vie.webp", imageAlt: "Espace commun du Studio GUMP, Paris 20e, où se déroulent les ateliers d'écriture" },
  accueil: { image: "/gump/studio-gump-paris-accueil.webp", imageAlt: "Accueil du Studio GUMP, Paris 20e" },
};

export const formations: Formation[] = [
  /* ───────────────── Parcours ───────────────── */
  {
    ...COMMON,
    ...GUMP.tournage,
    slug: "parcours-videaste",
    title: "Parcours Vidéaste",
    category: "Parcours",
    tag: "Semaine · Week-end",
    featured: true,
    price: 2990,
    duration: "64 h",
    durationDays: 8,
    level: "Débutant",
    rhythm: "8 jours sur 2 semaines, ou 8 samedis",
    places: "6 en semaine, 8 le samedi",
    audience: "Débutants, créateurs de contenu, personnes en reconversion.",
    prerequisites: COMPUTER,
    excerpt: "Devenir autonome sur toute la chaîne vidéo : son, lumière, cadre, tournage et postproduction.",
    subtitle: "Devenir autonome sur toute la chaîne vidéo : son, lumière, cadre, tournage et postproduction.",
    intro:
      "64 heures au Studio GUMP, en petit groupe : 8 jours sur 2 semaines, ou 8 samedis. Vous passez du son à la lumière, du tournage en studio au montage, et vous repartez avec le film que vous avez tourné et monté.",
    objectives: ["Capter l'image et le son.", "Éclairer, cadrer et tourner.", "Monter, mixer et exporter un film."],
    content: ["Jours 1 à 3 · Son, lumière, cadrage.", "Jours 4 et 5 · Tournage en studio.", "Jours 6 à 8 · Montage et mixage."],
    evaluation: evaluation("Projet final : le film tourné et monté pendant la formation."),
  },
  {
    ...COMMON,
    ...GUMP.etalonnage,
    slug: "parcours-videaste-etalonnage",
    title: "Parcours Vidéaste + Étalonnage",
    category: "Parcours",
    tag: "Semaine",
    featured: true,
    price: 3690,
    duration: "80 h",
    durationDays: 10,
    level: "Débutant",
    rhythm: "10 jours sur 2 semaines, en semaine",
    places: "6",
    audience: "Débutants, créateurs de contenu, personnes en reconversion.",
    prerequisites: COMPUTER,
    excerpt: "Le Parcours Vidéaste, prolongé de deux jours d'étalonnage.",
    subtitle: "Devenir autonome sur toute la chaîne vidéo, de la captation à l'étalonnage.",
    intro:
      "80 heures au Studio GUMP : tout le Parcours Vidéaste, puis deux jours d'étalonnage pour donner à vos images leur identité visuelle. 10 jours sur 2 semaines, en semaine.",
    objectives: ["Capter l'image et le son.", "Éclairer, cadrer et tourner.", "Monter, mixer et exporter un film.", "Étalonner son film."],
    content: [
      "Jours 1 à 3 · Son, lumière, cadrage.",
      "Jours 4 et 5 · Tournage en studio.",
      "Jours 6 à 8 · Montage et mixage.",
      "Jours 9 et 10 · Étalonnage.",
    ],
    evaluation: evaluation("Projet final : le film tourné, monté et étalonné pendant la formation."),
  },
  {
    ...COMMON,
    ...GUMP.montage,
    slug: "parcours-monteur",
    title: "Parcours Monteur",
    category: "Parcours",
    tag: "Semaine",
    featured: true,
    price: 4990,
    duration: "120 h",
    durationDays: 15,
    level: "Débutant",
    rhythm: "15 jours sur 3 semaines, du lundi au vendredi",
    places: "6",
    audience: "Débutants et vidéastes qui veulent se former au montage.",
    prerequisites: COMPUTER,
    excerpt: "Trois semaines consacrées au montage, au son et à l'étalonnage.",
    subtitle: "Trois semaines consacrées au montage, au son et à l'étalonnage.",
    intro:
      "120 heures en salle de montage au Studio GUMP : 15 jours sur 3 semaines, du lundi au vendredi. Des rushes à la livraison, vous apprenez à monter, mixer et étalonner.",
    objectives: [
      "Organiser un projet, des rushes à la livraison.",
      "Construire un montage narratif : raccords, rythme, dialogues.",
      "Mixer la bande-son et étalonner l'image.",
    ],
    content: [
      "Semaine 1 · Organisation, montage narratif, fiction et documentaire.",
      "Semaine 2 · Son et mixage, étalonnage.",
      "Semaine 3 · Projet personnel, livraison, présentation.",
    ],
    evaluation: evaluation("Projet final : une séquence montée, mixée et étalonnée."),
  },
  {
    ...COMMON,
    ...GUMP.salle,
    slug: "parcours-auteur-realisateur",
    title: "Parcours Auteur-Réalisateur",
    category: "Parcours",
    tag: "Soir · Semaine · Week-end",
    price: 3990,
    duration: "104 h",
    durationDays: 20,
    level: "Débutant",
    rhythm: "Chaque module à son propre rythme (voir sa page)",
    places: "Selon le module",
    audience: "Porteurs de projet qui veulent écrire et réaliser leur film.",
    prerequisites: COMPUTER,
    excerpt: "Écrire son propre projet de film, puis apprendre à le préparer et à le tourner.",
    subtitle: "Écrire son propre projet de film, puis apprendre à le préparer et à le tourner.",
    intro:
      "Un parcours de 104 heures composé de trois formations de la brochure : écrire son scénario, apprendre à tourner et à monter, puis préparer sa production. Chaque module a son propre rythme.",
    objectives: ["Développer un scénario personnel.", "Préparer un tournage.", "Tourner et monter son film."],
    content: [
      "Atelier scénaristique · 32 h.",
      "Parcours Vidéaste · 64 h.",
      "Initiation Production · 8 h.",
      "Total : 104 h.",
    ],
    evaluation: ["Celle de chaque module.", "Attestation de fin de formation remise à chacun."],
  },
  {
    ...COMMON,
    ...GUMP.projection,
    slug: "parcours-audiovisuel-complet",
    title: "Parcours Audiovisuel complet",
    category: "Parcours",
    tag: "Soir · Semaine",
    price: 4490,
    duration: "104 h",
    durationDays: 20,
    level: "Débutant",
    rhythm: "Chaque module à son rythme ; la partie Vidéaste en semaine",
    places: "Selon le module",
    audience: "Ceux qui veulent découvrir toute la chaîne d'un film.",
    prerequisites: COMPUTER,
    excerpt: "Toutes les étapes d'un film, de l'écriture à l'étalonnage.",
    subtitle: "Toutes les étapes d'un film, de l'écriture à l'étalonnage.",
    intro:
      "Un parcours de 104 heures composé de quatre formations de la brochure : écrire et préparer un projet, tourner, monter, mixer et étalonner. Chaque module a son rythme ; la partie Vidéaste se déroule en semaine.",
    objectives: ["Écrire et préparer un projet.", "Tourner : son, lumière, cadre.", "Monter, mixer et étalonner."],
    content: [
      "Parcours Vidéaste · 64 h.",
      "Étalonnage DaVinci Resolve · 16 h.",
      "Initiation Écriture de scénario · 16 h.",
      "Initiation Production · 8 h.",
      "Total : 104 h.",
    ],
    evaluation: ["Celle de chaque module.", "Attestation de fin de formation remise à chacun."],
  },

  /* ───────────────── Récit ───────────────── */
  {
    ...COMMON,
    ...GUMP.salle,
    slug: "initiation-ecriture-scenario",
    title: "Initiation Écriture de scénario",
    category: "Récit",
    tag: "Soir",
    price: 790,
    duration: "16 h",
    durationDays: 6,
    level: "Débutant",
    rhythm: "6 soirs sur 4 semaines",
    places: "6",
    audience: "Débutants, créateurs, porteurs de projet.",
    prerequisites: NONE,
    excerpt: "Une première approche théorique, puis des séances d'écriture en atelier.",
    subtitle: "Une première approche théorique, puis des séances d'écriture en atelier.",
    intro:
      "16 heures réparties sur 6 soirs : deux séances de théorie, puis quatre séances d'atelier pour écrire. Vous repartez avec vos textes et une note d'intention.",
    objectives: [
      "Structurer une idée en projet narratif.",
      "Connaître les documents d'écriture.",
      "Rédiger une note d'intention.",
    ],
    content: ["Semaine 1 · 2 séances de théorie, 19h–21h.", "Semaines 2 à 4 · 4 séances d'atelier, 18h30–21h30."],
    evaluation: evaluation("Projet final : les textes écrits pendant l'atelier."),
  },
  {
    ...COMMON,
    ...GUMP.salle,
    slug: "atelier-scenaristique",
    title: "Atelier scénaristique",
    category: "Récit",
    tag: "Week-end",
    price: 990,
    duration: "32 h",
    durationDays: 8,
    level: "Tous niveaux",
    rhythm: "8 dimanches, 15h–19h",
    places: "6",
    audience: "Auteurs, réalisateurs, porteurs d'un projet de scénario.",
    prerequisites: NONE,
    excerpt: "Huit dimanches pour avancer sur son scénario, accompagné, séance après séance.",
    subtitle: "Huit dimanches pour avancer sur son scénario, accompagné, séance après séance.",
    intro:
      "32 heures sur 8 dimanches après-midi pour faire avancer votre propre scénario, avec un accompagnement à chaque séance, jusqu'à la présentation de votre projet.",
    objectives: [
      "Développer un scénario dans la durée.",
      "Travailler la structure et les personnages.",
      "Réécrire et présenter son projet.",
    ],
    content: ["Structure dramatique, personnages, dialogues.", "Réécriture.", "Présentation du projet."],
    evaluation: evaluation("Projet final : présentation de son scénario à la dernière séance."),
  },
  {
    ...COMMON,
    ...GUMP.accueil,
    slug: "initiation-production",
    title: "Initiation Production",
    category: "Récit",
    tag: "Soir",
    price: 390,
    duration: "8 h",
    durationDays: 4,
    level: "Débutant",
    rhythm: "4 soirs sur 2 semaines, mardi et jeudi",
    places: "5",
    audience: "Porteurs de projet, futurs régisseurs ou producteurs.",
    prerequisites: NONE,
    excerpt: "Les bases pour préparer, organiser et suivre un tournage.",
    subtitle: "Les bases pour préparer, organiser et suivre un tournage.",
    intro:
      "8 heures sur 4 soirs, le mardi et le jeudi, pour apprendre à préparer un tournage, organiser les moyens et coordonner une production.",
    objectives: [
      "Préparer et planifier un tournage.",
      "Organiser les moyens humains et techniques.",
      "Coordonner une production.",
    ],
    content: ["Besoins d'un projet et plan de travail.", "Logistique et budget.", "Coordination."],
    evaluation: evaluation("Projet final : un plan de travail."),
  },

  /* ───────────────── Captation ───────────────── */
  {
    ...COMMON,
    ...GUMP.tournage,
    slug: "chef-operateur-alexa-mini",
    title: "Chef opérateur Alexa Mini",
    category: "Captation",
    tag: "Semaine · Week-end",
    price: 2190,
    duration: "40 h",
    durationDays: 5,
    level: "Débutant à intermédiaire",
    rhythm: "5 journées sur 2 semaines, en semaine et le dimanche",
    places: "6",
    audience: "Vidéastes et cadreurs ; conseillé : avoir déjà tenu une caméra.",
    prerequisites: NONE,
    excerpt: "Concevoir l'image d'un film et travailler en équipe image, au studio, sur une ARRI Alexa Mini.",
    subtitle: "Concevoir l'image d'un film et travailler en équipe image, au studio, sur une ARRI Alexa Mini.",
    intro:
      "40 heures sur 5 journées pour construire l'image d'un film sur le plateau du Studio GUMP : lumière, optique, cadre et mouvement, avec une caméra ARRI Alexa Mini.",
    objectives: [
      "Construire un parti pris visuel.",
      "Travailler lumière, optique, cadre et mouvement.",
      "Collaborer avec la réalisation.",
    ],
    content: [
      "Lumière et atmosphère.",
      "Cadre, mouvement et rythme.",
      "Prise en main de l'Alexa Mini.",
      "Travail en équipe image sur le plateau.",
    ],
    evaluation: evaluation("Projet final : mise en situation sur le plateau."),
  },
  {
    ...COMMON,
    ...GUMP.son,
    slug: "podcast-video",
    title: "Podcast vidéo",
    category: "Captation",
    tag: "Semaine",
    price: 1790,
    duration: "32 h",
    durationDays: 4,
    level: "Débutant",
    rhythm: "4 jours à la suite, en semaine",
    places: "6",
    audience: "Créateurs de contenu et porteurs d'un projet de podcast.",
    prerequisites: COMPUTER,
    excerpt: "Enregistrer, filmer et monter un podcast vidéo, en quatre jours.",
    subtitle: "Enregistrer, filmer et monter un podcast vidéo, en quatre jours.",
    intro:
      "32 heures sur 4 jours à la suite : le son, l'image, le tournage en studio puis la postproduction, pour repartir avec un épisode enregistré et monté.",
    objectives: ["Régler le son et l'image.", "Enregistrer un épisode en studio.", "Monter et exporter l'épisode."],
    content: ["Jour 1 · Son.", "Jour 2 · Image.", "Jour 3 · Tournage en studio.", "Jour 4 · Postproduction."],
    evaluation: evaluation("Projet final : l'épisode enregistré et monté."),
  },

  /* ───────────────── Postproduction ───────────────── */
  {
    ...COMMON,
    ...GUMP.etalonnage,
    slug: "etalonnage-davinci-resolve",
    title: "Étalonnage DaVinci Resolve",
    category: "Postproduction",
    tag: "Semaine",
    price: 990,
    duration: "16 h",
    durationDays: 2,
    level: "Débutant à intermédiaire",
    rhythm: "2 jours en semaine",
    places: "6",
    audience: "Monteurs, vidéastes, réalisateurs.",
    prerequisites: COMPUTER,
    excerpt: "Donner une identité visuelle à ses images et de la cohérence à un film.",
    subtitle: "Donner une identité visuelle à ses images et de la cohérence à un film.",
    intro:
      "16 heures sur 2 jours en salle d'étalonnage pour apprendre la couleur sous DaVinci Resolve : de la correction primaire à l'intention visuelle d'un film.",
    objectives: [
      "Comprendre la couleur et le contraste.",
      "Corriger en primaire et en secondaire.",
      "Raccorder un film d'un plan à l'autre.",
    ],
    content: [
      "Jour 1 · Correction primaire, LUT, espaces couleur.",
      "Jour 2 · Correction secondaire, intention visuelle, export.",
    ],
    evaluation: evaluation("Projet final : l'étalonnage complet d'un film court."),
  },

  /* ───────────────── Photo ───────────────── */
  {
    ...COMMON,
    slug: "photo-argentique",
    title: "Photo argentique, prise de vue et tirage",
    category: "Photo",
    tag: "Week-end",
    price: 1490,
    duration: "24 h",
    durationDays: 3,
    level: "Débutant",
    rhythm: "3 dimanches",
    places: "6",
    audience: "Débutants et passionnés d'image.",
    prerequisites: NONE,
    excerpt: "De la prise de vue sur pellicule jusqu'au tirage, réalisé à l'école.",
    subtitle: "De la prise de vue sur pellicule jusqu'au tirage, réalisé à l'école.",
    intro: "24 heures sur 3 dimanches : vous photographiez sur pellicule, puis vous développez et tirez vos images à l'école.",
    objectives: ["Régler son appareil et composer son cadre.", "Photographier sur pellicule.", "Développer et tirer ses images."],
    content: ["Réglages et cadre.", "Prise de vue.", "Développement et tirage."],
    evaluation: evaluation("Projet final : les tirages réalisés."),
  },
  {
    ...COMMON,
    slug: "photo-numerique",
    title: "Photo numérique",
    category: "Photo",
    tag: "Week-end",
    price: 990,
    duration: "16 h",
    durationDays: 2,
    level: "Débutant",
    rhythm: "2 dimanches",
    places: "6",
    audience: "Débutants qui veulent prendre en main leur appareil.",
    prerequisites: COMPUTER,
    excerpt: "Prendre en main son appareil photo, en intérieur et en extérieur.",
    subtitle: "Prendre en main son appareil photo, en intérieur et en extérieur.",
    intro: "16 heures sur 2 dimanches pour maîtriser votre appareil photo : l'exposition, les optiques, la lumière naturelle et artificielle.",
    objectives: [
      "Comprendre le triangle d'exposition.",
      "Choisir et utiliser ses optiques.",
      "Photographier en lumière naturelle et artificielle.",
    ],
    content: ["Prise en main et exposition.", "Optiques.", "Une partie en intérieur, une en extérieur."],
    evaluation: evaluation("Projet final : une série de photos en intérieur et en extérieur."),
  },

  /* ───────────────── Acting ───────────────── */
  {
    ...COMMON,
    ...GUMP.tournage,
    slug: "initiation-jeu-face-camera",
    title: "Initiation Jeu face caméra",
    category: "Acting",
    tag: "Soir",
    price: 390,
    duration: "8 h",
    durationDays: 4,
    level: "Débutant",
    rhythm: "4 jeudis, 19h–21h",
    places: "6",
    audience: "Curieux et comédiens débutants.",
    prerequisites: NONE,
    excerpt: "Découvrir le jeu réaliste au cinéma, face à la caméra.",
    subtitle: "Découvrir le jeu réaliste au cinéma, face à la caméra.",
    intro: "8 heures sur 4 jeudis soir, au studio : vous découvrez le jeu réaliste au cinéma et prenez vos repères face à la caméra.",
    objectives: ["Découvrir le jeu réaliste au cinéma.", "Prendre ses repères face à la caméra."],
    content: ["4 séances de 2 h au studio, face caméra."],
    evaluation: evaluation("Projet final : les exercices de jeu filmés."),
  },
  {
    ...COMMON,
    ...GUMP.tournage,
    slug: "bande-demo-comedien",
    title: "Bande démo comédien",
    category: "Acting",
    tag: "Soir",
    price: 490,
    priceLabel: "490 € / 890 €",
    duration: "8 h ou 16 h",
    durationDays: 4,
    level: "Tous niveaux",
    rhythm: "4 ou 8 soirs, lundi et mercredi, 19h–21h",
    places: "6",
    audience: "Comédiennes et comédiens.",
    prerequisites: NONE,
    accessDelay:
      "Entrée possible en cours de route. Inscription après un premier échange, jusqu'à 15 jours avant la session. Dates et horaires précis dans la convocation.",
    excerpt: "Tourner en studio les scènes de sa bande démo, et repartir avec sa bande démo brute.",
    subtitle: "Tourner en studio les scènes de sa bande démo, et repartir avec sa bande démo brute.",
    intro:
      "Des séances de 2 heures au studio pour préparer et tourner les scènes de votre bande démo. 490 € les 4 soirs (8 h), 890 € les 8 soirs (16 h). Entrée possible en cours de route.",
    objectives: ["Apprivoiser la caméra et le cadre.", "Se mettre en valeur à l'image.", "Jouer une scène seul, comme pour un casting."],
    content: ["Séances de 2 h au studio : préparation des scènes, tournage.", "490 € les 4 soirs (8 h), 890 € les 8 soirs (16 h)."],
    evaluation: evaluation("Projet final : la bande démo brute, remise à chacun."),
  },
];

/**
 * Anciennes formations (offre avant la brochure 2027) : leurs liens sont redirigés vers l'équivalent
 * le plus proche. Sert aux redirections, aux articles de blog et aux demandes déjà reçues.
 */
export const legacyFormations: Record<string, { title: string; to: string }> = {
  "pret-a-tourner": { title: "Prêt à tourner", to: "parcours-videaste" },
  "pret-a-tourner-etalonnage": { title: "Prêt à tourner + Étalonnage", to: "parcours-videaste-etalonnage" },
  "pret-a-tourner-postproduction": { title: "Prêt à tourner + 24h Postproduction", to: "parcours-monteur" },
  "technique-plateau": { title: "Technique plateau", to: "parcours-videaste" },
  "technique-plateau-tournage": { title: "Technique plateau + Tournage", to: "parcours-videaste" },
  postproduction: { title: "Postproduction", to: "parcours-monteur" },
  "postproduction-etalonnage": { title: "Postproduction + Étalonnage", to: "parcours-monteur" },
};

/** Rubriques pour la barre de filtres, dans l'ordre d'affichage. */
export const formationCategories: FormationCategory[] = [
  "Parcours",
  "Récit",
  "Captation",
  "Postproduction",
  "Photo",
  "Acting",
];

const localOnly = process.env.FORMATIONS_SOURCE === "local";

// Map database row back to camelCase Formation type
export function mapDbFormation(row: any): Formation {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    tag: row.tag || undefined,
    excerpt: row.excerpt,
    subtitle: row.subtitle,
    intro: row.intro,
    duration: row.duration,
    durationDays: row.duration_days,
    price: row.price ?? undefined,
    priceLabel: row.price_label || undefined,
    audience: row.audience || undefined,
    prerequisites: row.prerequisites || undefined,
    places: row.places || undefined,
    level: row.level,
    format: row.format,
    location: row.location,
    place: row.place || undefined,
    rhythm: row.rhythm,
    accessDelay: row.access_delay,
    accessibility: row.accessibility,
    featured: row.featured,
    objectives: row.objectives,
    content: row.content,
    methods: row.methods,
    evaluation: row.evaluation,
    image: row.image || undefined,
    imageAlt: row.image_alt || undefined,
    programPdfUrl: row.program_pdf_url || undefined,
    programPdfName: row.program_pdf_name || undefined,
  };
}

/** Ordre de la brochure : par rubrique, puis dans l'ordre du catalogue ci-dessus. */
function inCatalogOrder(list: Formation[]): Formation[] {
  const position = (f: Formation) => {
    const index = formations.findIndex((local) => local.slug === f.slug);
    return index === -1 ? formations.length : index;
  };
  const rank = (f: Formation) => {
    const index = formationCategories.indexOf(f.category);
    return index === -1 ? formationCategories.length : index;
  };
  return [...list].sort((a, b) => rank(a) - rank(b) || position(a) - position(b) || a.slug.localeCompare(b.slug));
}

/** Lit la table `formations` ; renvoie `null` si elle est vide, inaccessible ou si on force le catalogue local. */
async function fromDatabase(label: string): Promise<Formation[] | null> {
  if (localOnly) return null;
  try {
    const { data, error } = await supabase.from("formations").select("*");
    if (error) throw error;
    if (data && data.length > 0) return inCatalogOrder(data.map(mapDbFormation));
  } catch (err) {
    console.warn(`Supabase ${label} failed: ${(err as Error).message}. Falling back to local data.`);
  }
  return null;
}

export async function getAllFormations(): Promise<Formation[]> {
  return (await fromDatabase("getAllFormations")) ?? inCatalogOrder(formations);
}

export async function getFormationBySlug(slug: string): Promise<Formation | undefined> {
  const all = await getAllFormations();
  // Une ancienne adresse (article de blog, lien externe) mène à l'équivalent actuel.
  return all.find((f) => f.slug === slug) ?? all.find((f) => f.slug === legacyFormations[slug]?.to);
}

export async function getFeaturedFormations(): Promise<Formation[]> {
  return (await getAllFormations()).filter((f) => f.featured);
}

export async function getAllFormationSlugs(): Promise<string[]> {
  return (await getAllFormations()).map((f) => f.slug);
}

/** Suggère d'autres formations (hors slug courant), de la même rubrique d'abord. */
export async function getRelatedFormations(slug: string, count = 3): Promise<Formation[]> {
  const all = await getAllFormations();
  const current = all.find((f) => f.slug === slug);
  const others = all.filter((f) => f.slug !== slug);
  const sameCategory = others.filter((f) => f.category === current?.category);
  return [...sameCategory, ...others.filter((f) => !sameCategory.includes(f))].slice(0, count);
}
