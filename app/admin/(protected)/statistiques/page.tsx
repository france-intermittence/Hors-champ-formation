import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import InfoTip from "@/components/admin/InfoTip";
import SectionTitle from "@/components/admin/SectionTitle";
import SearchConsole from "@/components/admin/SearchConsole";
import StatTile from "@/components/admin/StatTile";
import StatsTable, { type Cell } from "@/components/admin/StatsTable";
import TrendChart from "@/components/admin/TrendChart";
import { getSearchConsoleReport } from "@/lib/gsc";
import { addDays, daysUntil, groupDays, parisDate, parsePeriod, parseView, periods, views, type Period, type View } from "@/lib/stats";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 1000;
const number = new Intl.NumberFormat("fr-FR");

/** Supabase renvoie 1000 lignes au plus par requête : on les lit toutes. */
async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data } = await page(from, from + PAGE_SIZE - 1);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

const numberCell = (value: number): Cell => ({ text: number.format(value), sort: value });

/** Compte les occurrences, de la plus fréquente à la moins fréquente. */
function ranking(entries: (string | null)[]): Cell[][] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    if (!entry) continue;
    counts.set(entry, (counts.get(entry) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => [{ text: label, sort: label }, numberCell(count)]);
}

function countByDay(rows: { created_at: string }[]) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const day = parisDate(row.created_at);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return (days: string[]) => days.reduce((total, d) => total + (counts.get(d) ?? 0), 0);
}

const filterClass = "flex items-center gap-2 font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted";

const tabClass = (active: boolean) =>
  `border px-4 py-2 font-condensed text-xs font-semibold uppercase tracking-wide2 ${
    active ? "border-ink bg-ink text-canvas" : "border-line bg-paper text-muted hover:border-ink hover:text-ink"
  }`;

async function SiteStats({ period, view }: { period: Period; view: View }) {
  const days = daysUntil(parisDate(), period);
  // Un jour de marge couvre le décalage horaire ; le tri par jour de Paris fait le reste.
  const since = `${addDays(days[0], -1)}T00:00:00Z`;
  const inPeriod = (row: { created_at: string }) => parisDate(row.created_at) >= days[0];

  const [viewRows, clickRows, leadRows] = await Promise.all([
    fetchAll<{ path: string | null; created_at: string }>((from, to) =>
      supabaseAdmin
        .from("analytics_events")
        .select("path, created_at")
        .eq("type", "page_view")
        .gte("created_at", since)
        .order("created_at")
        .range(from, to)
    ),
    fetchAll<{ label: string | null; created_at: string }>((from, to) =>
      supabaseAdmin
        .from("analytics_events")
        .select("label, created_at")
        .eq("type", "click")
        .gte("created_at", since)
        .order("created_at")
        .range(from, to)
    ),
    fetchAll<{ created_at: string }>((from, to) =>
      supabaseAdmin.from("leads").select("created_at").gte("created_at", since).order("created_at").range(from, to)
    ),
  ]);

  const pageViews = viewRows.filter(inPeriod);
  const clicks = clickRows.filter(inPeriod);
  const leads = leadRows.filter(inPeriod);

  const viewsIn = countByDay(pageViews);
  const clicksIn = countByDay(clicks);
  const leadsIn = countByDay(leads);
  const groups = groupDays(days, view);
  const chart = view === "jour" && period > 90 ? groupDays(days, "semaine") : groups;
  const series = [
    { name: "Pages vues", count: viewsIn },
    { name: "Clics suivis", count: clicksIn },
    { name: "Demandes", count: leadsIn },
  ].map(({ name, count }) => {
    const values = chart.map((g) => count(g.days));
    return { name, values, texts: values.map((v) => number.format(v)) };
  });

  return (
    <div className="space-y-12">
      <section>
        <SectionTitle title="Chiffres clés" info="Ce que font les visiteurs une fois sur votre site." />
        <p className="mb-4 text-sm text-muted">
          {period === 1 ? "Aujourd'hui" : `Les ${period} derniers jours, aujourd'hui compris`}. Pages vues et clics des
          visiteurs ayant accepté les cookies de mesure.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatTile index={1} label="Pages vues" info={explain.vues} value={number.format(pageViews.length)} />
          <StatTile index={2} label="Clics suivis" info={explain.clics} value={number.format(clicks.length)} />
          <StatTile index={3} label="Demandes reçues" info={explain.demandes} value={number.format(leads.length)} />
        </div>
      </section>

      <section className="space-y-8">
        <div>
          <SectionTitle
            title="Évolution"
            info="Pour voir si la fréquentation monte ou baisse. Choisissez un indicateur, puis courbe ou barres."
          />
          {chart.length > 1 ? (
            <TrendChart labels={chart.map((g) => g.label)} series={series} />
          ) : (
            <p className="text-sm text-muted">Choisissez une période de plusieurs jours pour voir une courbe.</p>
          )}
        </div>
        <StatsTable
          title="Détail par période"
          info="Pages vues, clics et demandes selon le regroupement choisi en haut."
          columns={["Période", "Pages vues", "Clics suivis", "Demandes"]}
          rows={[...groups].reverse().map((g) => [
            { text: g.label, sort: g.key },
            ...[viewsIn, clicksIn, leadsIn].map((count) => numberCell(count(g.days))),
          ])}
        />
      </section>

      <section className="space-y-8">
        <SectionTitle title="Ce qui attire" info="Les pages visitées et les boutons utilisés." />
        <StatsTable
          title="Pages les plus consultées"
          info="Nombre d'affichages de chaque page du site."
          columns={["Page", "Vues"]}
          rows={ranking(pageViews.map((p) => p.path))}
        />
        <StatsTable
          title="Boutons les plus utilisés"
          info="Clics sur les boutons suivis : contact, demande, appel à l'action."
          columns={["Élément", "Clics"]}
          rows={ranking(clicks.map((c) => c.label))}
        />
      </section>
    </div>
  );
}

const explain = {
  vues: "Nombre de pages affichées par les visiteurs ayant accepté la mesure. Une même personne peut en voir plusieurs.",
  clics: "Clics sur les boutons suivis du site, comme les boutons de contact ou de demande.",
  demandes: "Formulaires de contact envoyés. Ils sont tous comptés, avec ou sans acceptation des cookies.",
};

const tabs = [
  { value: "google", label: "Google (référencement)" },
  { value: "site", label: "Sur le site (visites et demandes)" },
] as const;

export default async function AdminStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ onglet?: string; periode?: string; vue?: string }>;
}) {
  const params = await searchParams;
  const period = parsePeriod(params.periode);
  const view = parseView(params.vue, period);
  const tab = params.onglet === "site" ? "site" : "google";

  const report = tab === "google" ? await getSearchConsoleReport(period) : null;
  const href = (next: { onglet?: string; periode?: number; vue?: string }) => {
    const query = new URLSearchParams({ onglet: next.onglet ?? tab, periode: String(next.periode ?? period) });
    if (next.vue) query.set("vue", next.vue);
    return `?${query}`;
  };

  return (
    <div>
      <p className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted">Statistiques</p>
      <h1 className="font-display text-3xl uppercase text-ink">Fréquentation et référencement</h1>

      <nav aria-label="Source" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.value} href={href({ onglet: t.value, vue: view })} className={tabClass(t.value === tab)}>
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4 border border-line bg-paper p-4">
        <div>
          <p className={filterClass}>
            Période <InfoTip text="La durée analysée. Elle s'applique à toute la page." />
          </p>
          <nav aria-label="Période" className="mt-2 flex flex-wrap gap-2">
            {periods.map((p) => (
              <Link key={p.value} href={href({ periode: p.value })} scroll={false} className={tabClass(p.value === period)}>
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <p className={filterClass}>
            Regroupement <InfoTip text="Comment les courbes et le détail découpent la période." />
          </p>
          <nav aria-label="Regroupement" className="mt-2 flex flex-wrap gap-2">
            {views.map((v) => (
              <Link key={v.value} href={href({ vue: v.value })} scroll={false} className={tabClass(v.value === view)}>
                {v.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mt-10">
        {report ? (
          <SearchConsole report={report} period={period} view={view} />
        ) : (
          <SiteStats period={period} view={view} />
        )}
      </div>
    </div>
  );
}
