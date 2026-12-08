import SectionTitle from "@/components/admin/SectionTitle";
import StatTile from "@/components/admin/StatTile";
import StatsTable, { type Cell } from "@/components/admin/StatsTable";
import TrendChart from "@/components/admin/TrendChart";
import type { GscReport, GscRow } from "@/lib/gsc";
import { dayLabel, daysUntil, groupDays, type Period, type View } from "@/lib/stats";

const number = new Intl.NumberFormat("fr-FR");
const decimal = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const signed = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
const percent = (ratio: number) => `${decimal.format(ratio * 100)} %`;

const deviceNames: Record<string, string> = { DESKTOP: "Ordinateur", MOBILE: "Mobile", TABLET: "Tablette" };

// Google renvoie des codes pays sur trois lettres.
const countryNames: Record<string, string> = {
  fra: "France", bel: "Belgique", che: "Suisse", can: "Canada", usa: "États-Unis", gbr: "Royaume-Uni",
  deu: "Allemagne", esp: "Espagne", ita: "Italie", mar: "Maroc", dza: "Algérie", tun: "Tunisie",
  sen: "Sénégal", civ: "Côte d'Ivoire", cmr: "Cameroun", mdg: "Madagascar", lux: "Luxembourg",
  reu: "La Réunion", mtq: "Martinique", glp: "Guadeloupe", cod: "RD Congo", cog: "Congo", hti: "Haïti",
};

const explain = {
  clics: "Nombre de fois où une personne a cliqué sur votre site depuis les résultats Google.",
  impressions: "Nombre de fois où votre site est apparu dans les résultats Google, même sans clic.",
  taux: "Part des impressions qui ont donné un clic. Plus il est élevé, plus vos titres donnent envie.",
  position: "Rang moyen de votre site dans les résultats. 1 est le meilleur ; au-delà de 10, c'est la deuxième page.",
};

const metricColumns = ["Clics", "Impressions", "Taux de clic", "Position"];
const metrics = (row: GscRow): Cell[] => [
  { text: number.format(row.clicks), sort: row.clicks },
  { text: number.format(row.impressions), sort: row.impressions },
  { text: percent(row.ctr), sort: row.ctr },
  { text: row.impressions ? decimal.format(row.position) : "–", sort: row.impressions ? row.position : null },
];
const labelCell = (text: string, sort: string = text): Cell => ({ text, sort });

/** Additionne des jours ; la position moyenne est pondérée par les impressions. */
function sum(rows: GscRow[]): GscRow {
  const clicks = rows.reduce((total, r) => total + r.clicks, 0);
  const impressions = rows.reduce((total, r) => total + r.impressions, 0);
  const weighted = rows.reduce((total, r) => total + r.position * r.impressions, 0);
  return {
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : 0,
    position: impressions ? weighted / impressions : 0,
  };
}

const change = (current: number, before: number) =>
  before ? `${signed.format(((current - before) / before) * 100)} % vs période précédente` : undefined;

export default function SearchConsole({ report, period, view }: { report: GscReport; period: Period; view: View }) {
  if (report.status === "not-configured") {
    return (
      <div className="border border-line bg-paper p-6 text-sm text-muted">
        <p className="font-medium text-ink">Search Console n&apos;est pas encore connectée.</p>
        <p className="mt-2">
          Ajoutez les variables <code className="font-mono">GSC_CLIENT_ID</code>,{" "}
          <code className="font-mono">GSC_CLIENT_SECRET</code> et{" "}
          <code className="font-mono">GSC_REFRESH_TOKEN</code>, puis redéployez.
        </p>
      </div>
    );
  }
  if (report.status === "error") {
    return <p className="border border-red-600 bg-paper p-6 text-sm text-red-600">{report.message}</p>;
  }

  const { totals, previous, queries, pages, devices, countries, start, end } = report;
  const byDay = new Map(report.days.map((row) => [row.keys![0], row]));
  const allDays = daysUntil(end, period);
  const groups = groupDays(allDays, view).map((g) => ({
    ...g,
    total: sum(g.days.flatMap((d) => byDay.get(d) ?? [])),
  }));
  // Au-delà de 90 barres, le graphique passe à la semaine pour rester lisible.
  const chart = view === "jour" && period > 90 ? groupDays(allDays, "semaine") : groups;
  const totalsByPoint = chart.map((g) => sum(g.days.flatMap((d) => byDay.get(d) ?? [])));
  const series = metricColumns.map((name, i) => ({
    name,
    values: totalsByPoint.map((t) => {
      const value = metrics(t)[i].sort as number | null;
      return value !== null && i === 2 ? value * 100 : value;
    }),
    texts: totalsByPoint.map((t) => metrics(t)[i].text),
    lowerIsBetter: i === 3,
  }));
  const positionGap = previous?.impressions ? totals.position - previous.position : 0;

  return (
    <div className="space-y-12">
      <section>
        <SectionTitle
          title="Chiffres clés"
          info="Comment votre site apparaît dans les résultats de recherche Google, sur la période choisie."
        />
        <p className="mb-4 text-sm text-muted">
          {period === 1 ? dayLabel(end) : `Du ${dayLabel(start)} au ${dayLabel(end)}`}. Les derniers jours sont
          provisoires chez Google.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            index={1}
            label="Clics depuis Google"
            info={explain.clics}
            value={number.format(totals.clicks)}
            hint={previous ? change(totals.clicks, previous.clicks) : undefined}
          />
          <StatTile
            index={2}
            label="Impressions"
            info={explain.impressions}
            value={number.format(totals.impressions)}
            hint={previous ? change(totals.impressions, previous.impressions) : undefined}
          />
          <StatTile
            index={3}
            label="Taux de clic"
            info={explain.taux}
            value={percent(totals.ctr)}
            hint={previous?.impressions ? `Avant : ${percent(previous.ctr)}` : undefined}
          />
          <StatTile
            index={4}
            label="Position moyenne"
            info={explain.position}
            value={decimal.format(totals.position)}
            hint={
              previous?.impressions
                ? `Avant : ${decimal.format(previous.position)}${
                    Math.abs(positionGap) >= 0.1 ? (positionGap < 0 ? " (mieux)" : " (moins bien)") : ""
                  }`
                : undefined
            }
          />
        </div>
      </section>

      <section className="space-y-8">
        <div>
          <SectionTitle
            title="Évolution"
            info="Pour voir si la visibilité monte ou baisse. Choisissez un indicateur, puis courbe ou barres."
          />
          {chart.length > 1 ? (
            <TrendChart labels={chart.map((g) => g.label)} series={series} />
          ) : (
            <p className="text-sm text-muted">Choisissez une période de plusieurs jours pour voir une courbe.</p>
          )}
        </div>
        <StatsTable
          title="Détail par période"
          info="Les mêmes indicateurs jour par jour, semaine par semaine ou mois par mois, selon le regroupement choisi en haut."
          columns={["Période", ...metricColumns]}
          rows={[...groups].reverse().map((g) => [labelCell(g.label, g.key), ...metrics(g.total)])}
        />
      </section>

      <section className="space-y-8">
        <SectionTitle
          title="Ce qui attire"
          info="Les mots tapés dans Google et les pages du site qui en profitent."
        />
        <StatsTable
          title="Recherches tapées dans Google"
          info="Les mots pour lesquels votre site est apparu. Beaucoup d'impressions et peu de clics : un titre à améliorer. Google masque les recherches trop rares."
          columns={["Recherche", ...metricColumns]}
          rows={queries.map((r) => [labelCell(r.keys![0]), ...metrics(r)])}
        />
        <StatsTable
          title="Pages vues dans Google"
          info="Les pages de votre site affichées dans les résultats de recherche."
          columns={["Page", ...metricColumns]}
          rows={pages.map((r) => [labelCell(r.keys![0].replace(/^https?:\/\/[^/]+/, "") || "/"), ...metrics(r)])}
        />
      </section>

      <section className="space-y-8">
        <SectionTitle title="Qui cherche" info="Les appareils et les pays des personnes qui voient votre site dans Google." />
        <StatsTable
          title="Appareils"
          info="Ordinateur, mobile ou tablette."
          columns={["Appareil", ...metricColumns]}
          rows={devices.map((r) => [labelCell(deviceNames[r.keys![0]] ?? r.keys![0]), ...metrics(r)])}
        />
        <StatsTable
          title="Pays"
          info="Pays depuis lequel la recherche a été faite."
          columns={["Pays", ...metricColumns]}
          rows={countries.map((r) => [labelCell(countryNames[r.keys![0]] ?? r.keys![0].toUpperCase()), ...metrics(r)])}
        />
      </section>
    </div>
  );
}
