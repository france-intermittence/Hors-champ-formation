import { site } from "@/data/navigation";

/**
 * Email d'accusé de réception envoyé à la personne qui remplit un formulaire.
 * HTML « email-safe » : tables, styles inline, aucune dépendance image
 * (le wordmark est en texte, le motif perforé est fait de cellules).
 * Palette et typographies alignées sur le site : canvas / ink, Bebas Neue,
 * Barlow Condensed, IBM Plex Mono, angles droits, filets fins.
 */

const C = {
  canvas: "#F7F6F2",
  paper: "#FFFFFF",
  ink: "#0A0A0A",
  deep: "#050505",
  muted: "#565656",
  line: "#D8D8D8",
  ghost: "#B8B8B8",
};

const F = {
  display: "'Bebas Neue', Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif",
  condensed: "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif",
  sans: "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  mono: "'IBM Plex Mono', 'SFMono-Regular', Menlo, Consolas, monospace",
};

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@600&family=Inter:wght@400;500&family=IBM+Plex+Mono&display=swap";

export type LeadConfirmationInput = {
  firstname: string;
  lastname?: string;
  /** Titre lisible de la formation choisie (pas le slug). */
  formationTitle?: string | null;
  profile?: string | null;
  message?: string | null;
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Bande « pellicule » rappelant les perforations du logo. */
function filmStrip(): string {
  const hole = `<td width="14" height="8" style="background:${C.canvas};font-size:0;line-height:0;">&nbsp;</td><td width="14" style="font-size:0;line-height:0;">&nbsp;</td>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr>${hole.repeat(
    12,
  )}</tr></table>`;
}

function recapRow(label: string, value: string, multiline = false): string {
  const body = multiline ? esc(value).replace(/\r?\n/g, "<br>") : esc(value);
  return `
    <tr>
      <td style="padding:16px 0;border-top:1px solid ${C.line};" valign="top">
        <div style="font-family:${F.condensed};font-size:12px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${C.muted};">${label}</div>
        <div style="margin-top:6px;font-family:${F.sans};font-size:15px;line-height:1.6;color:${C.ink};">${body}</div>
      </td>
    </tr>`;
}

function step(num: string, text: string): string {
  return `
    <tr>
      <td width="44" valign="top" style="padding:10px 0;font-family:${F.mono};font-size:13px;letter-spacing:0.16em;color:${C.muted};">${num}</td>
      <td valign="top" style="padding:10px 0;font-family:${F.sans};font-size:15px;line-height:1.6;color:${C.ink};">${text}</td>
    </tr>`;
}

export function leadConfirmationSubject(): string {
  return `Votre demande est bien reçue — ${site.name}`;
}

export function leadConfirmationEmail(input: LeadConfirmationInput): {
  subject: string;
  html: string;
  text: string;
} {
  const firstname = esc(input.firstname.trim());
  const recap = [
    input.formationTitle ? recapRow("Formation", input.formationTitle) : "",
    input.profile ? recapRow("Votre profil", input.profile) : "",
    input.message ? recapRow("Votre message", input.message, true) : "",
  ].join("");

  const preheader = "Nous avons bien reçu votre demande et revenons vers vous très vite.";
  const formationsUrl = `${site.url}/formations`;

  const html = `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${esc(leadConfirmationSubject())}</title>
  <link href="${FONTS_URL}" rel="stylesheet">
  <style>
    @media only screen and (max-width: 620px) {
      .wrap { width: 100% !important; }
      .px { padding-left: 24px !important; padding-right: 24px !important; }
      .h1 { font-size: 52px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${C.canvas};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.canvas};">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${C.paper};">

          <!-- En-tête -->
          <tr>
            <td class="px" style="background:${C.deep};padding:36px 40px 28px;" align="left">
              <div style="font-family:${F.display};font-size:34px;line-height:1;letter-spacing:0.02em;text-transform:uppercase;color:${C.canvas};">Hors Champ</div>
              <div style="margin-top:6px;font-family:${F.condensed};font-size:12px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${C.ghost};">Formation audiovisuelle</div>
            </td>
          </tr>
          <tr>
            <td style="background:${C.deep};padding:0 0 18px;" align="center">${filmStrip()}</td>
          </tr>

          <!-- Titre -->
          <tr>
            <td class="px" style="padding:48px 40px 8px;">
              <div style="font-family:${F.condensed};font-size:12px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${C.muted};">Demande reçue</div>
              <h1 class="h1" style="margin:14px 0 0;font-family:${F.display};font-weight:400;font-size:68px;line-height:0.95;text-transform:uppercase;color:${C.ink};">Merci ${firstname}.</h1>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td class="px" style="padding:20px 40px 8px;font-family:${F.sans};font-size:16px;line-height:1.65;color:${C.ink};">
              Nous avons bien reçu votre message. Un membre de l'équipe le lit et revient vers vous personnellement.
            </td>
          </tr>

          <!-- Récapitulatif -->
          ${
            recap
              ? `<tr>
            <td class="px" style="padding:28px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${recap}
                <tr><td style="border-top:1px solid ${C.line};font-size:0;line-height:0;">&nbsp;</td></tr>
              </table>
            </td>
          </tr>`
              : ""
          }

          <!-- Et maintenant -->
          <tr>
            <td class="px" style="padding:36px 40px 0;">
              <div style="font-family:${F.condensed};font-size:12px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${C.muted};">Et maintenant</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">
                ${step("01", "Nous étudions votre demande et votre profil.")}
                ${step("02", "Nous revenons vers vous par email ou par téléphone.")}
                ${step("03", "Nous vous aidons à choisir la formation et le financement adaptés.")}
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td class="px" style="padding:36px 40px 52px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background:${C.ink};">
                    <a href="${formationsUrl}" style="display:inline-block;padding:16px 28px;font-family:${F.condensed};font-size:14px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${C.canvas};text-decoration:none;">Découvrir les formations &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Pied -->
          <tr>
            <td class="px" style="background:${C.deep};padding:36px 40px;">
              <div style="font-family:${F.display};font-size:26px;line-height:1;letter-spacing:0.02em;text-transform:uppercase;color:${C.canvas};">${esc(site.baseline)}</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid #2a2a2a;">
                <tr>
                  <td style="padding-top:20px;font-family:${F.sans};font-size:13px;line-height:1.8;color:${C.ghost};">
                    <a href="mailto:${site.email}" style="color:${C.canvas};text-decoration:none;">${site.email}</a><br>
                    <a href="tel:${site.phone}" style="color:${C.canvas};text-decoration:none;">${site.phoneDisplay}</a><br>
                    ${esc(site.address.street)}, ${site.address.zip} ${esc(site.address.city)}
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:20px;font-family:${F.sans};font-size:11px;line-height:1.6;color:#7a7a7a;">
                    Vous recevez cet email car vous avez rempli un formulaire sur
                    <a href="${site.url}" style="color:${C.ghost};">${site.url.replace("https://", "")}</a>.
                    Vos données ne sont utilisées que pour traiter votre demande.
                    Vous pouvez répondre directement à cet email.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textParts = [
    `Merci ${input.firstname.trim()}.`,
    "",
    "Nous avons bien reçu votre message. Un membre de l'équipe le lit et revient vers vous personnellement.",
    "",
    input.formationTitle ? `Formation : ${input.formationTitle}` : "",
    input.profile ? `Profil : ${input.profile}` : "",
    input.message ? `Votre message :\n${input.message}` : "",
    "",
    "Et maintenant :",
    "01 — Nous étudions votre demande et votre profil.",
    "02 — Nous revenons vers vous par email ou par téléphone.",
    "03 — Nous vous aidons à choisir la formation et le financement adaptés.",
    "",
    `Découvrir les formations : ${formationsUrl}`,
    "",
    `${site.name} — ${site.email} — ${site.phoneDisplay}`,
    `${site.address.street}, ${site.address.zip} ${site.address.city}`,
  ];

  return {
    subject: leadConfirmationSubject(),
    html,
    text: textParts.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
  };
}
