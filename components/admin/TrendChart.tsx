"use client";

import { useState } from "react";

export interface Series {
  name: string;
  values: (number | null)[];
  /** Les mêmes valeurs, déjà mises en forme. */
  texts: string[];
  /** Position Google : 1 est en haut, et seule la courbe a un sens. */
  lowerIsBetter?: boolean;
}

const buttonClass = (active: boolean) =>
  `border px-3 py-1.5 font-condensed text-xs font-semibold uppercase tracking-wide2 ${
    active ? "border-ink bg-ink text-canvas" : "border-line text-muted hover:border-ink hover:text-ink"
  }`;

/** Évolution d'un indicateur à la fois, en courbe ou en barres. */
export default function TrendChart({ labels, series }: { labels: string[]; series: Series[] }) {
  const [selected, setSelected] = useState(0);
  const [type, setType] = useState<"courbe" | "barres">("courbe");
  const [hover, setHover] = useState<number | null>(null);

  const { name, values, texts, lowerIsBetter } = series[selected];
  const line = lowerIsBetter || type === "courbe";
  const known = values.filter((v): v is number => v !== null);
  const high = Math.max(...known, lowerIsBetter ? 2 : 1);
  const low = lowerIsBetter ? Math.min(...known, 1) : 0;
  const top = lowerIsBetter ? low : high;
  const bottom = lowerIsBetter ? high : low;

  const count = labels.length;
  const x = (i: number) => ((i + 0.5) / count) * 100;
  const y = (value: number) => ((top - value) / (top - bottom)) * 100;
  // Un jour sans donnée interrompt la courbe au lieu de la faire tomber à zéro.
  const path = values
    .map((v, i) => (v === null ? "" : `${i === 0 || values[i - 1] === null ? "M" : "L"}${x(i)},${y(v)}`))
    .join("");
  const axis = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  const active = hover !== null && hover < count ? hover : null;

  return (
    <div className="border border-line bg-paper p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Indicateur">
          {series.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={buttonClass(i === selected)}
            >
              {s.name}
            </button>
          ))}
        </div>
        {!lowerIsBetter && (
          <div className="flex gap-2" role="group" aria-label="Type de graphique">
            {(["courbe", "barres"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === type}
                onClick={() => setType(t)}
                className={buttonClass(t === type)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 min-h-5 font-mono text-xs text-ink" aria-live="polite">
        {active === null ? (
          <span className="text-muted">
            {lowerIsBetter ? "Plus la courbe est haute, mieux c'est. " : ""}Survolez ou touchez le graphique.
          </span>
        ) : (
          `${labels[active]} · ${name} : ${texts[active]}`
        )}
      </p>

      <div className="mt-2 flex gap-2">
        <div className="flex w-10 shrink-0 flex-col justify-between text-right font-mono text-[0.65rem] text-muted">
          <span>{axis.format(top)}</span>
          <span>{axis.format((top + bottom) / 2)}</span>
          <span>{axis.format(bottom)}</span>
        </div>
        <div className="relative h-56 min-w-0 flex-1" onPointerLeave={() => setHover(null)}>
          {[0, 50, 100].map((p) => (
            <div key={p} className="absolute inset-x-0 border-t border-line" style={{ top: `${p}%` }} />
          ))}
          {line ? (
            <>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible text-ink"
                aria-hidden
              >
                <path
                  d={path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {values.map((v, i) =>
                v === null || (i !== active && count > 31) ? null : (
                  <span
                    key={i}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-paper ${
                      i === active ? "h-3 w-3" : "h-2 w-2"
                    }`}
                    style={{ left: `${x(i)}%`, top: `${y(v)}%` }}
                  />
                )
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {values.map((v, i) => (
                <div key={i} className="flex h-full min-w-0 flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[24px] rounded-t-[4px] bg-ink ${i === active ? "opacity-60" : ""}`}
                    style={{ height: `${v ? Math.max(100 - y(v), 2) : 0}%` }}
                  />
                </div>
              ))}
            </div>
          )}
          {active !== null && line && (
            <div className="absolute inset-y-0 w-px bg-muted" style={{ left: `${x(active)}%` }} />
          )}
          {/* Zones de survol sur toute la hauteur, plus larges que les marques. */}
          <div className="absolute inset-0 flex">
            {labels.map((label, i) => (
              <div
                key={i}
                title={`${label} · ${texts[i]}`}
                className="h-full flex-1"
                onPointerEnter={() => setHover(i)}
                onPointerDown={() => setHover(i)}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="ml-12 mt-2 flex justify-between gap-4 font-mono text-[0.65rem] text-muted">
        <span>{labels[0]}</span>
        <span className="text-right">{labels[count - 1]}</span>
      </div>
    </div>
  );
}
