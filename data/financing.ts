import type { FinancingSolution, Step } from "@/types";

/** Étapes d'inscription. */
export const inscriptionSteps: Step[] = [
  {
    title: "Choisissez votre formation",
    description:
      "Identifiez le parcours adapté à votre objectif, votre niveau et votre disponibilité.",
  },
  {
    title: "Vérifiez votre financement",
    description:
      "Nous analysons ensemble les dispositifs mobilisables selon votre situation.",
  },
  {
    title: "Constituez votre dossier",
    description:
      "Nous vous transmettons les documents nécessaires et vous accompagnons à chaque étape.",
  },
  {
    title: "Validation et accord de prise en charge",
    description:
      "Une fois l'accord obtenu, nous confirmons votre place sur la session choisie.",
  },
  {
    title: "Démarrez votre formation",
    description:
      "Vous rejoignez le studio à Paris et entrez directement dans la pratique.",
  },
];

/** Solutions de financement (brochure 2027). Un seul prix, quel que soit le financement. */
export const financingSolutions: FinancingSolution[] = [
  {
    tag: "Professionnels de l'audiovisuel",
    title: "AFDAS",
    description:
      "Pour les professionnels de la culture et de l'audiovisuel. Nous vous aidons à monter votre dossier.",
  },
  {
    tag: "Salariés",
    title: "OPCO",
    description:
      "Pour les salariés, via leur opérateur de compétences. Nous vous aidons à monter votre dossier.",
  },
  {
    tag: "Demandeurs d'emploi",
    title: "France Travail",
    description:
      "Pour les demandeurs d'emploi. Nous vous aidons à monter votre dossier.",
  },
  {
    tag: "Entreprises",
    title: "Employeur",
    description:
      "Votre employeur peut financer la formation dans le cadre de son plan de développement des compétences.",
  },
  {
    tag: "Particuliers",
    title: "Autofinancement",
    description:
      "Réglez votre formation vous-même, jusqu'à 4 fois sans frais.",
  },
];

/** Documents utiles téléchargeables (liens à brancher). */
export const usefulDocuments: { title: string; meta: string }[] = [
  { title: "Programme détaillé des formations", meta: "PDF" },
  { title: "Règlement intérieur", meta: "PDF" },
  { title: "Conditions générales de vente", meta: "PDF" },
  { title: "Guide des financements", meta: "PDF" },
  { title: "Livret d'accueil du stagiaire", meta: "PDF" },
];
