import type { TeamMember } from "@/types";
import { slugify } from "@/lib/utils";

/**
 * Formateurs de Hors Champ Formation. Sans photo, la page affiche un cadre avec le prénom.
 * Le nom complet (`name`) reste dans le code pour le référencement ; le site n'affiche que le prénom.
 */
const members: Omit<TeamMember, "firstName" | "anchor">[] = [
  {
    name: "Solal Elmosnino",
    slug: "solal-elmosnino",
    role: "Réalisateur, fondateur de Mal Barré, responsable pédagogique",
    bio: "Je suis réalisateur et j’ai fondé Mal Barré. J’ai réalisé des campagnes pour Ba&sh, Boucheron et Sofitel, et j’ai reçu le Prix du meilleur montage au Nikon Film Festival 2024. Chez Hors Champ, on apprend en faisant : avec du vrai matériel, dans des conditions réelles.",
    courses: [],
    image: "/formateurs/solal-elmosnino-formateur-hors-champ.webp",
    hoverImage: "/formateurs/solal-elmosnino-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Victor Affagard",
    slug: "victor-affagard",
    role: "Réalisateur et scénariste",
    bio: "Je suis réalisateur et scénariste depuis 7 ans. J’ai participé à des ateliers de direction et de training d’acteurs, et j’en ai dirigé. Avec cette initiation, je veux faire découvrir le jeu réaliste au cinéma à ceux qui sont curieux de l’essayer.",
    courses: ["Initiation Jeu face caméra"],
    image: "/formateurs/victor-affagard-formateur-hors-champ.webp",
    hoverImage: "/formateurs/victor-affagard-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Louis Berthier-Castello",
    slug: "louis-berthier-castello",
    role: "Scénariste",
    bio: "Je suis scénariste de fiction depuis 2023, pour la télévision, le cinéma et l’animation. Mon cours d’écriture est un véritable atelier : une première approche théorique, puis le métier dans les conditions du réel et des dynamiques d’aujourd’hui.",
    courses: ["Initiation Écriture de scénario", "Atelier scénaristique"],
    image: "/formateurs/louis-berthier-castello-formateur-hors-champ.webp",
    hoverImage: "/formateurs/louis-berthier-castello-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Alexis Bron",
    slug: "alexis-bron",
    role: "Producteur",
    bio: "Je suis producteur. J’ai passé dix ans chez R&G Productions et TF1, sur des programmes comme « Burger Quiz », « Que sont-ils devenus ? », « Flavie en France » et le Ballon d’Or.",
    courses: ["Initiation Production"],
    image: "/formateurs/alexis-bron-formateur-hors-champ.webp",
    hoverImage: "/formateurs/alexis-bron-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Mattéo Comby",
    slug: "matteo-comby",
    role: "Ingénieur du son",
    bio: "Ingénieur du son diplômé de l’ESRA, je suis responsable son du Ramy Ciné Club et des podcasts « Flop » et « Les Gaffeurs » à la SACD. Je travaille en tournage, en studio et au mixage : courts-métrages, dont un pour Arte, la mini-série Netflix « Soleil noir », publicités et concerts.",
    courses: ["Podcast vidéo", "Parcours Vidéaste"],
    image: "/formateurs/matteo-comby-formateur-hors-champ.webp",
    hoverImage: "/formateurs/matteo-comby-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Juliette Cortade",
    slug: "juliette-cortade",
    role: "Cheffe opératrice et électricienne",
    bio: "Depuis 2019, je suis cheffe opératrice et cadreuse pour De bonne heure production : documentaires, interviews, captations et live. Intermittente, je travaille comme cadreuse, technicienne vidéo et électricienne sur des publicités, des courts-métrages, des séries et des clips. Je suis aussi électricienne et machiniste au Conservatoire national supérieur d’art dramatique.",
    courses: ["Parcours Vidéaste"],
  },
  {
    name: "Arman Fernandez",
    slug: "arman-fernandez",
    role: "Électricien de tournage",
    bio: "Je suis électro sur les tournages et assistant vidéo en événementiel depuis plusieurs années. J’ai envie de transmettre ce que je sais de la lumière et de la vidéo aux plus curieux.",
    courses: ["Parcours Vidéaste"],
  },
  {
    name: "Jonathan Figoli",
    slug: "jonathan-figoli",
    role: "Réalisation et post-production",
    bio: "Diplômé en audiovisuel en 2006, je travaille entre le plateau et la post-production. J’ai été assistant réalisateur sur des publicités TV et web et des films institutionnels, et je réalise mes propres vidéos : une centaine de formats courts que j’écris, filme et produis pour YouTube et TikTok. Formé à la réalisation et à l’écriture de fiction, je maîtrise Premiere Pro, DaVinci Resolve et Pro Tools, et je signe le son et la musique de films publicitaires (Pierre Fabre, Carrefour, Décathlon), de jeux vidéo et d’un documentaire.",
    courses: ["Parcours Monteur", "Parcours Vidéaste"],
  },
  {
    name: "Ary Hougron",
    slug: "ary-hougron",
    role: "Technicien lumière",
    bio: "Je suis technicien lumière dans l’audiovisuel depuis plusieurs années, en fiction, en clip et en émission. Je vous fais découvrir le rôle de la lumière dans une image, son importance pour le récit et pour l’atmosphère d’une scène, puis comment la façonner sur un tournage à travers des cas pratiques.",
    courses: ["Parcours Vidéaste"],
    image: "/formateurs/ary-hougron-formateur-hors-champ.webp",
    hoverImage: "/formateurs/ary-hougron-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Arthur Pomponne",
    slug: "arthur-pomponne",
    role: "Assistant caméra",
    bio: "Assistant caméra, je suis passionné d’optique et d’argentique. J’enseigne les réglages de base du matériel, le regard sur le cadre, la prise de vue et le développement argentique, ainsi que la façon de préparer et de mener un tournage en équipe.",
    courses: ["Photo argentique", "Photo numérique", "Parcours Vidéaste"],
    image: "/formateurs/arthur-pomponne-formateur-hors-champ.webp",
    hoverImage: "/formateurs/arthur-pomponne-formateur-hors-champ-couleur.webp",
  },
  {
    name: "Paco Wiser",
    slug: "paco-wiser",
    role: "Directeur de la photographie",
    bio: "Directeur de la photographie, j’ai 40 ans d’expérience derrière la caméra et j’enseigne l’image et le cinéma à l’EICAR. Je transmets la lumière, le cadre et la conduite d’une équipe sur un plateau, pour traduire en images les intentions d’un réalisateur. J’aide aussi les comédiens à exister dans le cadre et à préparer une scène pour un casting.",
    courses: ["Chef opérateur Alexa Mini", "Bande démo comédien"],
    image: "/formateurs/paco-wiser-formateur-hors-champ.webp",
    hoverImage: "/formateurs/paco-wiser-formateur-hors-champ-couleur.webp",
  },
];

/** Les profils sans photo passent en fin de liste ; l’ordre est conservé dans chaque groupe. */
export const team: TeamMember[] = members
  .map((m) => {
    const firstName = m.name.split(" ")[0];
    return { ...m, firstName, anchor: slugify(firstName) };
  })
  .sort((a, b) => Number(!a.image) - Number(!b.image));
