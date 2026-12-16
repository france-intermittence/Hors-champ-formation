import type { FaqItem } from "@/types";

/** FAQ générale (accueil, formations). */
export const generalFaq: FaqItem[] = [
  {
    question: "À qui s'adressent les formations ?",
    answer:
      "Nos formations s'adressent aux créateurs de contenu, vidéastes indépendants, profils créatifs, personnes en reconversion, débutants motivés et professionnels qui souhaitent structurer leur pratique audiovisuelle. Chaque parcours précise son niveau d'entrée.",
  },
  {
    question: "Quels sont les prérequis ?",
    answer:
      "Nos formations sont ouvertes sans condition de diplôme ni d'expérience. Selon la formation, il suffit de savoir utiliser un ordinateur, ou rien du tout. Les prérequis sont indiqués sur chaque fiche. Le matériel professionnel est fourni au studio.",
  },
  {
    question: "Comment se déroule l'évaluation ?",
    answer:
      "Positionnement à l'entrée, exercices évalués par le formateur, grille d'acquis au début et à la fin, puis projet final. Une attestation de fin de formation est remise à chacun.",
  },
  {
    question: "Existe-t-il des financements ?",
    answer:
      "Oui. Selon votre situation : AFDAS pour les professionnels de la culture et de l'audiovisuel, OPCO pour les salariés, France Travail pour les demandeurs d'emploi, votre employeur, ou en autofinancement jusqu'à 4 fois sans frais. Le prix est le même quel que soit le financement. Nous vous aidons à monter votre dossier. Les conditions de chaque dispositif peuvent évoluer : contactez-nous.",
  },
];

/** FAQ spécifique financement. */
export const financingFaq: FaqItem[] = [
  {
    question: "Comment savoir si ma formation est finançable ?",
    answer:
      "Le plus simple est d'échanger avec nous : nous regardons votre situation (professionnel de l'audiovisuel, salarié, demandeur d'emploi, entreprise) et le dispositif adapté : AFDAS, OPCO, France Travail ou employeur.",
  },
  {
    question: "Quel est le délai pour obtenir une prise en charge ?",
    answer:
      "Les délais varient selon l'organisme financeur. Nous vous recommandons d'anticiper plusieurs semaines avant le démarrage souhaité afin de constituer et valider votre dossier sereinement.",
  },
  {
    question: "Puis-je payer en plusieurs fois ?",
    answer:
      "Oui : en autofinancement, vous pouvez régler jusqu'à 4 fois sans frais.",
  },
  {
    question: "Que se passe-t-il si mon financement n'est pas accepté ?",
    answer:
      "Nous étudions avec vous les alternatives possibles : autre dispositif, paiement échelonné ou report sur une session ultérieure. L'objectif est de trouver une solution adaptée à votre projet.",
  },
];

/** FAQ contact. */
export const contactFaq: FaqItem[] = [
  {
    question: "Sous quel délai vais-je être recontacté ?",
    answer:
      "Nous revenons vers vous sous 48 heures ouvrées après réception de votre demande, par e-mail ou par téléphone selon votre préférence.",
  },
  {
    question: "Puis-je venir visiter le studio avant de m'inscrire ?",
    answer:
      "Oui, nous organisons des rendez-vous et des temps d'échange sur place à Paris. Précisez-le dans votre message et nous conviendrons d'un créneau.",
  },
  {
    question: "Proposez-vous des formations sur mesure pour les équipes ?",
    answer:
      "Oui. Pour les entreprises et collectifs, nous construisons des programmes adaptés à vos objectifs, votre matériel et votre niveau. Décrivez-nous votre besoin via le formulaire.",
  },
];
