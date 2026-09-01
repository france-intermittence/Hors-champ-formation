import { Fragment, type ReactNode } from "react";
import Link from "next/link";

/**
 * Syntaxe de lien autorisée dans les textes d'article : `[libellé](/chemin)`.
 * Interne = chemin absolu commençant par `/`. Externe = http(s).
 * Rien d'autre n'est interprété : le HTML éventuel reste échappé par React.
 */
const LINK_PATTERN = /\[([^\]\n]+)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)/g;

/**
 * Découpe un texte d'article en fragments et transforme les liens Markdown
 * en `<Link>` (interne) ou en ancre `rel="noopener"` (externe).
 *
 * Utilisé pour les paragraphes rédigés hors de l'éditeur — notamment ceux
 * produits par le workflow n8n, qui a besoin de poser des liens internes.
 */
export function renderRichText(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(LINK_PATTERN)) {
    const [raw, label, href] = match;
    const start = match.index ?? 0;

    if (start > cursor) parts.push(text.slice(cursor, start));

    parts.push(
      href.startsWith("/") ? (
        <Link
          key={`${start}-${href}`}
          href={href}
          className="underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
        >
          {label}
        </Link>
      ) : (
        <a
          key={`${start}-${href}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
        >
          {label}
        </a>
      )
    );

    cursor = start + raw.length;
  }

  if (cursor === 0) return text;
  if (cursor < text.length) parts.push(text.slice(cursor));

  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}
