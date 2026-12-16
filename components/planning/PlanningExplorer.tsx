"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  planningCourses,
  planningMonths,
  planningSessions,
  type PlanningSession,
} from "@/data/planning";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";

const FIRST = planningSessions[0].date;
const LAST = planningSessions[planningSessions.length - 1].date;
const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const courseById = new Map(planningCourses.map((c) => [c.id, c]));
const byDate = new Map<string, PlanningSession[]>();
for (const s of planningSessions) byDate.set(s.date, [...(byDate.get(s.date) ?? []), s]);

// Dates manipulées en UTC pour que le serveur et le navigateur affichent la même chose.
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);
const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "UTC" }).format(toDate(iso));
const longDate = (iso: string) => format(iso, { weekday: "long", day: "numeric", month: "long" });
const shortDate = (iso: string) => format(iso, { day: "numeric", month: "short" });

/** Jours affichés pour un mois : semaines complètes, du lundi au dimanche. */
function monthGrid(year: number, month: number): string[] {
  const first = new Date(Date.UTC(year, month, 1));
  const last = new Date(Date.UTC(year, month + 1, 0));
  const start = 1 - ((first.getUTCDay() + 6) % 7);
  const end = last.getUTCDate() + (6 - ((last.getUTCDay() + 6) % 7));
  return Array.from({ length: end - start + 1 }, (_, i) =>
    toIso(new Date(Date.UTC(year, month, start + i))),
  );
}

const monthIndexOf = (iso: string) => {
  const i = planningMonths.findIndex((m) => m.month === toDate(iso).getUTCMonth());
  return i === -1 ? planningMonths.length - 1 : i;
};

/** Regroupe les séances d'une formation en sessions (promos), ou par mois si elle est continue. */
function cohortsOf(courseId: string): PlanningSession[][] {
  const groups: PlanningSession[][] = [];
  for (const s of planningSessions.filter((x) => x.course === courseId)) {
    const previous = groups[groups.length - 1];
    const isNew = s.step
      ? s.step.startsWith("1/")
      : !previous || previous[0].date.slice(0, 7) !== s.date.slice(0, 7);
    if (isNew || !previous) groups.push([s]);
    else previous.push(s);
  }
  return groups;
}

const contactHref = (message: string) => `/contact?message=${encodeURIComponent(message)}`;

const ctaClass =
  "group inline-flex w-full items-center justify-center gap-3 border border-ink bg-ink px-6 py-4 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas transition-colors hover:bg-transparent hover:text-ink";
const eyebrow = "font-mono text-xs uppercase tracking-wide2 text-muted";

/** Tarif et fiche de chaque formation, tirés du catalogue (par `slug` de formation). */
export type PlanningCatalog = Record<string, { price: string; href: string }>;

export default function PlanningExplorer({ catalog = {} }: { catalog?: PlanningCatalog }) {
  const [month, setMonth] = useState(0);
  const [course, setCourse] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const panel = useRef<HTMLElement>(null);

  // Liens profonds : /planning?formation=podcast&date=2027-02-22
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const f = params.get("formation");
    const d = params.get("date");
    const validCourse = f && courseById.has(f) ? f : null;
    const validDate = d && byDate.has(d) ? d : null;
    setCourse(validCourse);
    setDate(validDate);
    if (validDate) setMonth(monthIndexOf(validDate));
    else if (validCourse) setMonth(monthIndexOf(cohortsOf(validCourse)[0][0].date));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    if (course) url.searchParams.set("formation", course);
    else url.searchParams.delete("formation");
    if (date) url.searchParams.set("date", date);
    else url.searchParams.delete("date");
    window.history.replaceState(window.history.state, "", url);
  }, [course, date, ready]);

  /** Sur mobile, la fiche est sous le calendrier : on y amène l'utilisateur. */
  const revealPanel = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start" }));
  };

  const pickCourse = (id: string | null) => {
    setCourse(id);
    setDate(null);
    if (!id) return;
    const { month: shown } = planningMonths[month];
    const dates = planningSessions.filter((s) => s.course === id).map((s) => s.date);
    if (!dates.some((d) => toDate(d).getUTCMonth() === shown)) setMonth(monthIndexOf(dates[0]));
  };

  const pickDate = (iso: string, courseId: string | null = null) => {
    setDate(iso);
    setCourse(courseId);
    if (toDate(iso).getUTCMonth() !== planningMonths[month].month) setMonth(monthIndexOf(iso));
    revealPanel();
  };

  const current = planningMonths[month];
  const days = useMemo(() => monthGrid(current.year, current.month), [current]);
  const active = hovered ?? course;
  const selected = course ? courseById.get(course) : undefined;
  const trainers = selected?.teamLabel
    ? team.filter((m) => m.courses.includes(selected.teamLabel!))
    : [];

  return (
    <div>
      {/* 1. Choisir par formation */}
      <p className={eyebrow}>Choisissez une formation</p>
      <div className="mt-4 flex flex-wrap gap-2" onMouseLeave={() => setHovered(null)}>
        {[{ id: null, name: "Toutes" }, ...planningCourses].map((c) => (
          <button
            key={c.id ?? "all"}
            type="button"
            aria-pressed={course === c.id}
            onClick={() => pickCourse(c.id)}
            onMouseEnter={() => setHovered(c.id)}
            onFocus={() => setHovered(c.id)}
            onBlur={() => setHovered(null)}
            className={cn(
              "border px-4 py-2 font-condensed text-sm font-semibold uppercase tracking-wide2 transition duration-200 hover:-translate-y-0.5 motion-reduce:transform-none",
              course === c.id
                ? "border-ink bg-ink text-canvas"
                : "border-line bg-paper text-ink hover:border-ink",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* 2. Choisir par date */}
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
        <div className="flex flex-wrap gap-px border border-line bg-line" role="group" aria-label="Mois">
          {planningMonths.map((m, i) => {
            const hasCourse =
              !active ||
              planningSessions.some((s) => s.course === active && toDate(s.date).getUTCMonth() === m.month);
            return (
              <button
                key={m.label}
                type="button"
                aria-pressed={month === i}
                onClick={() => setMonth(i)}
                className={cn(
                  "px-4 py-3 font-condensed text-sm font-semibold uppercase tracking-wide2 transition-colors",
                  month === i ? "bg-ink text-canvas" : "bg-paper hover:bg-canvas",
                  month !== i && !hasCourse && "text-ghost",
                )}
              >
                {m.label}
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-3">
          <span className={eyebrow}>Aller à une date</span>
          <input
            type="date"
            min={FIRST}
            max={LAST}
            value={date ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              if (v >= FIRST && v <= LAST) pickDate(v);
            }}
            className="border border-line bg-paper px-3 py-2 font-mono text-sm outline-none focus:border-ink"
          />
        </label>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Calendrier */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-4xl uppercase">
              {current.label} {current.year}
            </h2>
            <div className="flex gap-2">
              {[
                { d: -1, Icon: ChevronLeft, label: "Mois précédent" },
                { d: 1, Icon: ChevronRight, label: "Mois suivant" },
              ].map(({ d, Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={!planningMonths[month + d]}
                  onClick={() => setMonth(month + d)}
                  className="inline-flex h-11 w-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-canvas disabled:pointer-events-none disabled:opacity-30"
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-px border border-line bg-line">
            {WEEKDAYS.map((d) => (
              <div key={d} className="bg-ink py-2 text-center font-condensed text-xs font-semibold uppercase tracking-wide2 text-canvas">
                {d}
              </div>
            ))}
            {days.map((iso) => {
              const sessions = byDate.get(iso) ?? [];
              const outside = toDate(iso).getUTCMonth() !== current.month;
              return (
                <div
                  key={iso}
                  className={cn(
                    "relative min-h-16 min-w-0 p-1 sm:min-h-32",
                    outside ? "bg-canvas" : "bg-paper",
                    date === iso && "z-10 ring-2 ring-inset ring-ink",
                  )}
                >
                  {/* Sur mobile le bouton couvre toute la case. */}
                  <button
                    type="button"
                    disabled={!sessions.length}
                    onClick={() => pickDate(iso)}
                    aria-label={`${longDate(iso)} : ${sessions.length} séance(s)`}
                    aria-pressed={date === iso}
                    className="absolute inset-0 flex items-start p-1 text-left font-mono text-xs enabled:hover:bg-ink/5 sm:static sm:w-full sm:p-0.5"
                  >
                    <span className={cn(outside && "text-ghost")}>{toDate(iso).getUTCDate()}</span>
                  </button>

                  <span className="pointer-events-none absolute bottom-1.5 left-1 right-1 flex flex-wrap gap-0.5 sm:hidden" aria-hidden>
                    {sessions.map((s) => (
                      <span
                        key={s.course + s.time}
                        className={cn(
                          "h-2 w-2 border border-ink",
                          s.studio && "bg-ink",
                          active && s.course !== active && "opacity-15",
                        )}
                      />
                    ))}
                  </span>

                  <ul className="mt-1 hidden space-y-1 sm:block">
                    {sessions.map((s) => {
                      const c = courseById.get(s.course)!;
                      const dim = active && s.course !== active;
                      return (
                        <li key={s.course + s.time}>
                          <button
                            type="button"
                            onClick={() => pickDate(iso, s.course)}
                            onMouseEnter={() => setHovered(s.course)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(s.course)}
                            onBlur={() => setHovered(null)}
                            title={`${c.name} · ${s.time}${s.step ? ` · séance ${s.step}` : ""}${s.topic ? ` · ${s.topic}` : ""}`}
                            className={cn(
                              "block w-full border border-ink px-1 py-1 text-left leading-tight transition duration-200 hover:scale-[1.04] motion-reduce:transform-none",
                              s.studio ? "bg-ink text-canvas" : "bg-paper text-ink",
                              dim && "opacity-20",
                              outside && !dim && "opacity-50",
                            )}
                          >
                            <span className="block break-words font-condensed text-[0.68rem] font-semibold uppercase">
                              {c.name.replace(" · semaine", "").replace(" · samedi", "")}
                            </span>
                            <span className="block font-mono text-[0.6rem] opacity-70">{s.time}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <ul className="mt-4 flex flex-wrap gap-6 font-mono text-xs text-muted">
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 border border-ink bg-paper" aria-hidden /> Salle de cours
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 border border-ink bg-ink" aria-hidden /> Studio de tournage
            </li>
          </ul>
        </div>

        {/* Fiche : formation ou journée sélectionnée */}
        <aside
          ref={panel}
          aria-live="polite"
          className="viewfinder scroll-mt-24 border border-ink bg-paper p-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
        >
          {(course || date) && (
            <button
              type="button"
              onClick={() => {
                setCourse(null);
                setDate(null);
              }}
              className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase text-muted hover:text-ink"
            >
              <X className="h-3 w-3" aria-hidden /> Réinitialiser
            </button>
          )}

          {selected ? (
            <>
              <p className={eyebrow}>{selected.duration}</p>
              <h3 className="mt-2 font-display text-3xl uppercase leading-none">{selected.name}</h3>
              <dl className="mt-5 space-y-3 text-sm">
                {[
                  ["Quand", selected.schedule],
                  ["Rythme", selected.rhythm],
                  ["Lieu", selected.room],
                  ["Places", selected.places],
                  ...(catalog[selected.slug] ? [["Tarif", catalog[selected.slug].price]] : []),
                ].map(([term, value]) => (
                  <div key={term} className="grid grid-cols-[4.5rem_1fr] gap-3">
                    <dt className={eyebrow}>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                {trainers.length > 0 && (
                  <div className="grid grid-cols-[4.5rem_1fr] gap-3">
                    <dt className={eyebrow}>Avec</dt>
                    <dd>
                      {trainers.map((m, i) => (
                        <span key={m.slug}>
                          {i > 0 && ", "}
                          <a href={`/methode#${m.anchor}`} className="underline underline-offset-4">
                            {m.firstName}
                          </a>
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              {catalog[selected.slug] && (
                <a
                  href={catalog[selected.slug].href}
                  className="mt-5 inline-flex items-center gap-2 font-condensed text-sm font-semibold uppercase tracking-wide2 underline underline-offset-4 hover:text-muted"
                >
                  Voir la fiche formation <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              )}

              <p className={cn(eyebrow, "mt-6 border-t border-line pt-5")}>Choisissez vos dates</p>
              <ul className="mt-3 space-y-2">
                {cohortsOf(selected.id).map((group) => {
                  const total = group[0].step ? Number(group[0].step.split("/")[1]) : 0;
                  const isOpen = group.some((s) => s.date === date);
                  const from = group[0].date;
                  const to = group[group.length - 1].date;
                  return (
                    <li key={from} className={cn("border", isOpen ? "border-ink" : "border-line")}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => pickDate(from, selected.id)}
                        className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left text-sm transition-colors hover:bg-canvas"
                      >
                        <span className="font-semibold">
                          {total ? `${shortDate(from)} → ${shortDate(to)}` : format(from, { month: "long" })}
                        </span>
                        <span className="font-mono text-xs text-muted">
                          {group.length}
                          {total > group.length ? `/${total}` : ""} séance{group.length > 1 ? "s" : ""}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="border-t border-line px-3 py-3">
                          <ul className="flex flex-wrap gap-1.5">
                            {group.map((s) => (
                              <li key={s.date}>
                                <button
                                  type="button"
                                  onClick={() => pickDate(s.date, selected.id)}
                                  title={[s.time, s.topic].filter(Boolean).join(" · ")}
                                  className={cn(
                                    "border px-2 py-1 font-mono text-xs transition-colors",
                                    s.date === date ? "border-ink bg-ink text-canvas" : "border-line hover:border-ink",
                                  )}
                                >
                                  {shortDate(s.date)}
                                </button>
                              </li>
                            ))}
                          </ul>
                          {total > group.length && (
                            <p className="mt-2 text-xs text-muted">La suite se déroule après juillet 2027.</p>
                          )}
                          {group
                            .filter((s) => s.date === date)
                            .map((s) => (
                              <p key={s.date} className="mt-3 text-sm">
                                {longDate(s.date)}, {s.time}
                                {s.step && ` · séance ${s.step}`}
                                {s.topic && ` · ${s.topic}`}
                              </p>
                            ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <a
                href={contactHref(
                  date
                    ? `Bonjour, je souhaite réserver une place pour « ${selected.name} » (date repérée : ${longDate(date)} 2027).`
                    : `Bonjour, je souhaite des informations sur « ${selected.name} ».`,
                )}
                data-track="planning-reserver"
                className={cn(ctaClass, "mt-6")}
              >
                Demander une place
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </>
          ) : date ? (
            <>
              <p className={eyebrow}>Au programme</p>
              <h3 className="mt-2 font-display text-3xl uppercase leading-none">{longDate(date)}</h3>
              {byDate.has(date) ? (
                <ul className="mt-5 space-y-2">
                  {byDate.get(date)!.map((s) => (
                    <li key={s.course + s.time}>
                      <button
                        type="button"
                        onClick={() => pickDate(date, s.course)}
                        onMouseEnter={() => setHovered(s.course)}
                        onMouseLeave={() => setHovered(null)}
                        className="group flex w-full items-center justify-between gap-3 border border-line px-3 py-3 text-left transition-colors hover:border-ink hover:bg-ink hover:text-canvas"
                      >
                        <span>
                          <span className="block font-condensed font-semibold uppercase tracking-wide2">
                            {courseById.get(s.course)!.name}
                          </span>
                          <span className="block font-mono text-xs opacity-70">
                            {[s.time, s.step && `séance ${s.step}`, s.topic, s.studio ? "studio" : "salle de cours"]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-muted">Aucune séance ce jour-là.</p>
              )}
            </>
          ) : (
            <>
              <p className={eyebrow}>Mode d&apos;emploi</p>
              <h3 className="mt-2 font-display text-3xl uppercase leading-none">À vous de jouer</h3>
              <ol className="mt-5 space-y-4 text-sm">
                <li>
                  <strong>Par formation :</strong> choisissez-la en haut, ses dates s&apos;allument dans le calendrier.
                </li>
                <li>
                  <strong>Par date :</strong> cliquez sur un jour pour voir tout ce qui s&apos;y passe.
                </li>
                <li>
                  <strong>En un coup d&apos;œil :</strong> survolez une séance pour repérer toutes les autres.
                </li>
              </ol>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
