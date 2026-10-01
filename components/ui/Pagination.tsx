import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn, pad2 } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** Chemin de la première page ; les suivantes sont `${basePath}/page/N`. */
  basePath?: string;
}

function hrefForPage(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}/page/${page}`;
}

/**
 * Navigation entre les pages du blog. Rendue en liens réels (pas de bouton JS)
 * pour rester crawlable : c'est le seul chemin vers les articles au-delà de la
 * première page.
 */
export default function Pagination({ currentPage, totalPages, basePath = "/blog" }: PaginationProps) {
  if (totalPages <= 1) return null;

  // Fenêtre glissante de 3 numéros max, centrée sur la page courante.
  const windowSize = Math.min(3, totalPages);
  const start = Math.min(Math.max(currentPage - 1, 1), totalPages - windowSize + 1);
  const pages = Array.from({ length: windowSize }, (_, i) => start + i);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav aria-label="Pagination des articles" className="mt-14 border-t border-line pt-8">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {hasPrev ? (
            <Link
              href={hrefForPage(basePath, currentPage - 1)}
              rel="prev"
              className="group inline-flex items-center gap-2 border border-line px-4 py-2.5 font-condensed text-sm font-semibold uppercase tracking-wide2 transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden />
              Précédent
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 border border-line px-4 py-2.5 font-condensed text-sm font-semibold uppercase tracking-wide2 text-ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Précédent
            </span>
          )}
        </li>

        {pages.map((page) => (
          <li key={page}>
            {page === currentPage ? (
              <span
                aria-current="page"
                className="inline-flex min-w-[2.75rem] items-center justify-center border border-ink bg-ink px-3 py-2.5 font-mono text-sm text-canvas"
              >
                {pad2(page)}
              </span>
            ) : (
              <Link
                href={hrefForPage(basePath, page)}
                aria-label={`Page ${page}`}
                className={cn(
                  "inline-flex min-w-[2.75rem] items-center justify-center border border-line px-3 py-2.5",
                  "font-mono text-sm text-muted transition-colors hover:border-ink hover:text-ink"
                )}
              >
                {pad2(page)}
              </Link>
            )}
          </li>
        ))}

        <li>
          {hasNext ? (
            <Link
              href={hrefForPage(basePath, currentPage + 1)}
              rel="next"
              className="group inline-flex items-center gap-2 border border-line px-4 py-2.5 font-condensed text-sm font-semibold uppercase tracking-wide2 transition-colors hover:border-ink"
            >
              Suivant
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 border border-line px-4 py-2.5 font-condensed text-sm font-semibold uppercase tracking-wide2 text-ghost">
              Suivant
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
