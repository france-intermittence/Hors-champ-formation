import { NextResponse, type NextRequest } from "next/server";
import { leadSchema } from "@/lib/validation/lead";
import { UNDECIDED } from "@/lib/validation/fields";
import { emailDomainExists } from "@/lib/validation/email-domain";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return NextResponse.json({ error: "Champs invalides.", fields }, { status: 400 });
  }

  const { website, ...data } = parsed.data;
  if (website) {
    // Honeypot rempli : probable bot, on renvoie un succès silencieux sans rien enregistrer.
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (!(await emailDomainExists(data.email))) {
    const message = "Ce domaine email n'existe pas. Vérifiez votre adresse.";
    return NextResponse.json({ error: "Champs invalides.", fields: { email: message } }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from("leads").insert({
    lastname: data.lastname,
    firstname: data.firstname,
    email: data.email,
    phone: data.phone,
    profile: data.profile,
    formation_slug: data.formation === UNDECIDED ? null : data.formation,
    // La colonne n'accepte pas le vide.
    message: data.message || "(Aucune précision)",
    consent: true,
    source_path: request.headers.get("referer") || null,
  });

  if (error) {
    return NextResponse.json({ error: "Erreur lors de l'enregistrement." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
