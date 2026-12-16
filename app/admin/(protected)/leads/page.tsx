import { supabaseAdmin } from "@/lib/supabase-admin";
import LeadsTable from "@/components/admin/LeadsTable";
import { getAllFormations, legacyFormations } from "@/data/formations";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const { data: leads } = await supabaseAdmin
    .from("leads")
    .select("id, created_at, lastname, firstname, email, phone, profile, formation_slug, message, status, source_path")
    .order("created_at", { ascending: false });

  const formations = await getAllFormations();
  // Les demandes reçues avant la brochure 2027 gardent le nom de l'ancienne formation.
  const formationTitles = {
    ...Object.fromEntries(Object.entries(legacyFormations).map(([slug, f]) => [slug, `${f.title} (ancienne offre)`])),
    ...Object.fromEntries(formations.map((f) => [f.slug, f.title])),
  };

  return (
    <div>
      <p className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted">Leads</p>
      <h1 className="font-display text-3xl uppercase text-ink">Demandes de contact</h1>
      <div className="mt-8">
        <LeadsTable leads={leads ?? []} formationTitles={formationTitles} />
      </div>
    </div>
  );
}
