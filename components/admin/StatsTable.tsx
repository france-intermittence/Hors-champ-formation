"use client";

import { useState } from "react";
import InfoTip from "@/components/admin/InfoTip";

const headClass = "font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted";

/** `sort` est la valeur brute qui sert au tri ; `null` reste toujours en bas. */
export type Cell = { text: string; sort: number | string | null };

interface StatsTableProps {
  title: string;
  columns: string[];
  rows: Cell[][];
  /** Explication affichée au survol du « i ». */
  info: string;
}

const pageSizes = [5, 10, 50, 100];
const pagerClass = "border px-3 py-1.5 disabled:cursor-default disabled:opacity-30";

function compare(a: Cell["sort"], b: Cell["sort"], direction: 1 | -1) {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  return direction * (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "fr"));
}

/** Tableau triable d'un clic sur le titre d'une colonne, paginé au-delà de 5 lignes. */
export default function StatsTable({ title, columns, rows, info }: StatsTableProps) {
  const [size, setSize] = useState(pageSizes[0]);
  const [page, setPage] = useState(0);
  const [order, setOrder] = useState<{ column: number; direction: 1 | -1 } | null>(null);

  const sorted = order
    ? [...rows].sort((a, b) => compare(a[order.column].sort, b[order.column].sort, order.direction))
    : rows;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  // Un changement de période peut raccourcir la liste : on reste sur une page existante.
  const current = Math.min(page, pages - 1);
  const first = current * size;
  const shown = sorted.slice(first, first + size);

  // Les chiffres commencent par le plus grand, les libellés par ordre alphabétique.
  const sortBy = (column: number) => {
    setPage(0);
    setOrder((previous) => ({
      column,
      direction: previous?.column === column ? (previous.direction === 1 ? -1 : 1) : column ? -1 : 1,
    }));
  };

  return (
    <div className="min-w-0">
      <h3 className={`flex items-center gap-2 ${headClass}`}>
        {title}
        <InfoTip text={`${info} Cliquez sur un titre de colonne pour trier.`} />
      </h3>
      {rows.length === 0 ? (
        <p className="mt-4 border border-line bg-paper p-6 text-center text-sm text-muted">Aucune donnée.</p>
      ) : (
        <div className="mt-4 overflow-x-auto border border-line bg-paper">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {columns.map((column, i) => {
                  const active = order?.column === i;
                  return (
                    <th
                      key={column}
                      aria-sort={active ? (order.direction === 1 ? "ascending" : "descending") : "none"}
                      className={i ? "text-right" : ""}
                    >
                      <button
                        type="button"
                        onClick={() => sortBy(i)}
                        className={`whitespace-nowrap px-4 py-3 hover:text-ink ${headClass} ${active ? "!text-ink" : ""}`}
                      >
                        {column} <span aria-hidden>{active ? (order.direction === 1 ? "▲" : "▼") : "↕"}</span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {shown.map((row, index) => (
                <tr key={first + index} className="border-b border-line last:border-b-0 hover:bg-canvas">
                  {row.map((cell, i) => (
                    <td
                      key={columns[i]}
                      title={i ? undefined : cell.text}
                      className={`px-4 py-3 ${i ? "whitespace-nowrap text-right tabular-nums" : "max-w-xs truncate"}`}
                    >
                      {cell.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > pageSizes[0] && (
            <div className={`flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 ${headClass}`}>
              <div className="flex items-center gap-1" role="group" aria-label="Lignes par page">
                <span className="mr-2">Afficher</span>
                {pageSizes.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={n === size}
                    onClick={() => {
                      setSize(n);
                      setPage(0);
                    }}
                    className={`border px-2.5 py-1.5 ${n === size ? "border-ink bg-ink text-canvas" : "border-line hover:border-ink"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums">
                  {first + 1}–{first + shown.length} sur {rows.length}
                </span>
                <button
                  type="button"
                  disabled={current === 0}
                  onClick={() => setPage(current - 1)}
                  className={`${pagerClass} border-line enabled:hover:border-ink`}
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={current >= pages - 1}
                  onClick={() => setPage(current + 1)}
                  className={`${pagerClass} border-line enabled:hover:border-ink`}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
