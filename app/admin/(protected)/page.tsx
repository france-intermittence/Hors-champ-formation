import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { formatDate } from "@/lib/utils";
import StatTile from "@/components/admin/StatTile";

export const dynamic = "force-dynamic";

function startOfDaysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function AdminDashboardPage() {
  const since = startOfDaysAgo(29);

  const [pageViewsRes, totalLeadsRes, newLeadsRes, totalPostsRes, recentLeadsRes] = await Promise.all([
    supabaseAdmin
      .from("analytics_events")
      .select("id", { count: "exact", head: true })
      .eq("type", "page_view")
      .gte("created_at", since.toISOString()),
    supabaseAdmin.from("leads").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("leads").select("id", { count: "exact", head: true }).gte("created_at", since.toISOString()),
    supabaseAdmin.from("posts").select("slug", { count: "exact", head: true }),
    supabaseAdmin
      .from("leads")
      .select("id, created_at, firstname, lastname, email, status")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const recentLeads = recentLeadsRes.data ?? [];

  return (
    <div>
      <p className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted">Dashboard</p>
      <h1 className="font-display text-3xl uppercase text-ink">Vue d&apos;ensemble</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile index={1} label="Visites (30 derniers jours)" value={String(pageViewsRes.count ?? 0)} />
        <StatTile index={2} label="Nouveaux leads (30 jours)" value={String(newLeadsRes.count ?? 0)} />
        <StatTile index={3} label="Leads (total)" value={String(totalLeadsRes.count ?? 0)} />
        <StatTile index={4} label="Articles publiés" value={String(totalPostsRes.count ?? 0)} />
      </div>

      <Link
        href="/admin/statistiques"
        className="mt-6 inline-flex font-condensed text-xs font-semibold uppercase tracking-wide2 text-ink underline underline-offset-4"
      >
        Voir les statistiques détaillées
      </Link>

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted">
            Derniers leads
          </h2>
          <Link href="/admin/leads" className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-ink underline underline-offset-4">
            Voir tout
          </Link>
        </div>
        <div className="mt-4 border border-line bg-paper">
          {recentLeads.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">Aucun lead pour l&apos;instant.</p>
          ) : (
            recentLeads.map((lead) => (
              <Link
                key={lead.id}
                href={`/admin/leads?lead=${lead.id}`}
                className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5 transition-colors last:border-b-0 hover:bg-canvas"
              >
                <div>
                  <p className="text-sm text-ink">
                    {lead.firstname} {lead.lastname}
                  </p>
                  <p className="text-xs text-muted">{lead.email}</p>
                </div>
                <span className="font-mono text-xs text-muted">{formatDate(lead.created_at.slice(0, 10))}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
