/** Périodes et regroupements de la page Statistiques. Les dates sont au format AAAA-MM-JJ. */

export const periods = [
  { value: 1, label: "1 jour" },
  { value: 7, label: "7 jours" },
  { value: 28, label: "28 jours" },
  { value: 90, label: "3 mois" },
  { value: 365, label: "12 mois" },
] as const;

export const views = [
  { value: "jour", label: "Par jour" },
  { value: "semaine", label: "Par semaine" },
  { value: "mois", label: "Par mois" },
] as const;

export type Period = (typeof periods)[number]["value"];
export type View = (typeof views)[number]["value"];

export function parsePeriod(value: unknown): Period {
  return periods.find((p) => String(p.value) === value)?.value ?? 28;
}

export function parseView(value: unknown, period: Period): View {
  return views.find((v) => v.value === value)?.value ?? (period === 365 ? "mois" : period === 90 ? "semaine" : "jour");
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Date du jour à Paris pour un instant donné. */
export function parisDate(instant: Date | string = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(instant));
}

/** Les `length` jours qui se terminent à `end`, du plus ancien au plus récent. */
export function daysUntil(end: string, length: number): string[] {
  return Array.from({ length }, (_, i) => addDays(end, i - length + 1));
}

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));

export const dayLabel = (date: string) =>
  format(date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

/** Regroupe des jours consécutifs par jour, semaine (du lundi) ou mois. */
export function groupDays(days: string[], view: View): { key: string; label: string; days: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const day of days) {
    const weekday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
    const key = view === "jour" ? day : view === "semaine" ? addDays(day, -weekday) : day.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), day]);
  }
  return [...groups].map(([key, list]) => {
    const first = list[0];
    const last = list[list.length - 1];
    const short = { day: "numeric", month: "short" } as const;
    const label =
      view === "jour"
        ? dayLabel(first)
        : view === "semaine"
          ? first === last
            ? dayLabel(first)
            : `Du ${format(first, short)} au ${format(last, { ...short, year: "numeric" })}`
          : format(first, { month: "long", year: "numeric" });
    return { key, label, days: list };
  });
}
