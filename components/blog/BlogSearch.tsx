"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { PostSearchHit } from "@/data/posts";

type Status = "idle" | "loading" | "done" | "error";

/**
 * Recherche d'articles côté client. Le blog reste statique (ISR) : les résultats
 * viennent de /api/blog/search, et la liste s'affiche sous le champ plutôt qu'en
 * menu flottant (plus simple et plus fiable sur mobile).
 */
export default function BlogSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PostSearchHit[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  const term = query.trim();
  const active = term.length >= 2;

  useEffect(() => {
    if (!active) {
      setResults([]);
      setStatus("idle");
      return;
    }

    setStatus("loading");
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/blog/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { results: PostSearchHit[] };
        setResults(json.results);
        setStatus("done");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, active]);

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div role="search" className="mx-auto w-full max-w-3xl">
      <label htmlFor="blog-search" className="label">
        Rechercher un article
      </label>
      <div className="relative mt-3">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
          strokeWidth={1.5}
          aria-hidden
        />
        <input
          ref={inputRef}
          id="blog-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && query && setQuery("")}
          placeholder="Cadrage, lumière, financement CPF…"
          autoComplete="off"
          maxLength={100}
          className="h-14 w-full border border-line bg-paper pl-12 pr-12 text-base text-ink placeholder:text-ghost transition-colors focus:border-ink focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label="Effacer la recherche"
            className="absolute right-0 top-0 inline-flex h-14 w-12 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          </button>
        )}
      </div>

      <div aria-live="polite" className="sr-only">
        {status === "done" && `${results.length} résultat${results.length > 1 ? "s" : ""}`}
      </div>

      {active && (
        <div className="mt-4">
          {status === "loading" && <p className="py-4 text-sm text-muted">Recherche en cours…</p>}
          {status === "error" && (
            <p className="py-4 text-sm text-muted">
              La recherche est momentanément indisponible. Réessayez dans un instant.
            </p>
          )}
          {status === "done" && results.length === 0 && (
            <p className="py-4 text-sm text-muted">
              Aucun article ne correspond à « {term} ». Essayez un autre mot-clé.
            </p>
          )}
          {status === "done" && results.length > 0 && (
            <ul className="border-t border-line">
              {results.map((hit) => (
                <li key={hit.slug} className="border-b border-line">
                  <Link href={`/blog/${hit.slug}`} className="group flex items-start gap-4 py-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
                        <span className="font-condensed font-semibold uppercase tracking-wide2 text-ink">
                          {hit.category}
                        </span>
                        <span>{formatDate(hit.date)}</span>
                      </div>
                      <h3 className="mt-2 font-condensed text-lg font-semibold uppercase leading-tight tracking-wide2 transition-colors group-hover:text-muted">
                        {hit.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{hit.excerpt}</p>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
