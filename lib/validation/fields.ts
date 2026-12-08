/** Règles de saisie d'une demande, partagées entre le navigateur et l'API. */

export const profiles = [
  "Créateur de contenu",
  "Vidéaste indépendant",
  "Artiste / profil créatif",
  "En reconversion",
  "Débutant motivé",
  "Professionnel de l'audiovisuel",
  "Entreprise / équipe",
];

/** Valeur de « Je ne sais pas encore » : un choix explicite, distinct d'un champ vide. */
export const UNDECIDED = "indecis";

export type LeadField =
  | "lastname"
  | "firstname"
  | "email"
  | "phone"
  | "profile"
  | "formation"
  | "consent";

const typoDomains: Record<string, string> = {
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.fr": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "yaho.fr": "yahoo.fr",
  "outlok.com": "outlook.com",
  "orange.con": "orange.fr",
};

function nameError(value: string, label: string): string {
  const letters = value.match(/\p{L}/gu)?.length ?? 0;
  if (letters < 2 || !/^\p{L}[\p{L}\p{M} '’.-]*$/u.test(value) || /(\p{L})\1\1/iu.test(value)) {
    return `Indiquez un ${label} valide (lettres uniquement).`;
  }
  return "";
}

function emailError(value: string): string {
  const email = value.toLowerCase();
  const valid =
    /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(email);
  if (!valid) return "Indiquez une adresse email valide (ex. prenom.nom@domaine.fr).";
  const domain = email.split("@")[1];
  const suggestion = typoDomains[domain];
  return suggestion ? `Vérifiez votre adresse : vouliez-vous écrire @${suggestion} ?` : "";
}

/** Numéro français (0X ou +33) ou international commençant par +. */
function phoneError(value: string): string {
  const invalid = "Indiquez un numéro valide (ex. 06 12 34 56 78 ou +32 470 12 34 56).";
  if (!/^\+?[\d\s.()-]+$/.test(value)) return invalid;
  const digits = value.replace(/\(0\)/, "").replace(/[\s.()-]/g, "").replace(/^00/, "+");
  const french = /^(\+33|0)[1-9]\d{8}$/.test(digits);
  const international = /^\+(?!33)[1-9]\d{7,14}$/.test(digits);
  if (!french && !international) return invalid;
  // Faux numéros évidents : chiffre répété ou suite 0123456789.
  const tail = digits.slice(-8);
  if (/^(\d)\1{7}$/.test(tail) || digits.endsWith("123456789")) return invalid;
  return "";
}

/** Message d'erreur d'un champ obligatoire, ou chaîne vide s'il est correct. */
export function fieldError(field: LeadField, raw: string): string {
  const value = raw.trim();
  if (field === "consent") return value ? "" : "Votre accord est nécessaire pour envoyer la demande.";
  if (!value) return "Ce champ est obligatoire.";
  switch (field) {
    case "lastname":
      return nameError(value, "nom");
    case "firstname":
      return nameError(value, "prénom");
    case "email":
      return emailError(value);
    case "phone":
      return phoneError(value);
    case "profile":
      return profiles.includes(value) ? "" : "Sélectionnez votre profil.";
    case "formation":
      return /^[a-z0-9-]+$/.test(value) ? "" : "Sélectionnez une formation.";
  }
}
