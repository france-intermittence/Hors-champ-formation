"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { PostSearchHit } from "@/data/posts";

/**
 * Expose le blog aux agents IA du navigateur via WebMCP (standard expérimental :
 * Chrome expose `document.modelContext`, d'anciennes versions `navigator.modelContext`).
 * Sans support navigateur, ne fait rien. N'ajoute aucun rendu.
 */

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>, ctx?: { signal?: AbortSignal }) => Promise<unknown>;
  annotations?: Record<string, boolean>;
}

interface ModelContext {
  registerTool: (tool: ModelContextTool, options?: { signal?: AbortSignal }) => unknown;
}

function getModelContext(): ModelContext | undefined {
  const doc = document as unknown as { modelContext?: ModelContext };
  const nav = navigator as unknown as { modelContext?: ModelContext };
  return doc.modelContext ?? nav.modelContext;
}

export default function BlogWebMcp() {
  const router = useRouter();

  useEffect(() => {
    const modelContext = getModelContext();
    if (!modelContext || typeof modelContext.registerTool !== "function") return;

    const controller = new AbortController();
    const options = { signal: controller.signal };

    const register = (tool: ModelContextTool) => {
      try {
        const result = modelContext.registerTool(tool, options);
        if (result instanceof Promise) result.catch(() => {});
      } catch {
        // Outil déjà enregistré ou API différente : on ignore, le site reste utilisable.
      }
    };

    register({
      name: "search_blog_articles",
      description:
        "Recherche des articles du blog Hors Champ Formation (audiovisuel : tournage, cadrage, lumière, son, montage, étalonnage, financement). Renvoie titre, extrait, catégorie, date et URL.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Mot-clé ou expression à chercher (2 caractères minimum)." },
        },
        required: ["query"],
      },
      annotations: { readOnlyHint: true },
      execute: async (args, ctx) => {
        const query = String(args.query ?? "").trim();
        if (query.length < 2) return { results: [], error: "Requête trop courte (2 caractères minimum)." };
        const res = await fetch(`/api/blog/search?q=${encodeURIComponent(query)}`, { signal: ctx?.signal });
        if (!res.ok) return { results: [], error: "Recherche indisponible." };
        const json = (await res.json()) as { results: PostSearchHit[] };
        return {
          results: json.results.map((hit) => ({
            title: hit.title,
            excerpt: hit.excerpt,
            category: hit.category,
            date: hit.date,
            slug: hit.slug,
            url: `${window.location.origin}/blog/${hit.slug}`,
          })),
        };
      },
    });

    register({
      name: "open_blog_article",
      description: "Ouvre un article du blog dans l'onglet courant à partir de son slug (obtenu via search_blog_articles).",
      inputSchema: {
        type: "object",
        properties: {
          slug: { type: "string", description: "Slug de l'article, par exemple « financer-formation-cpf-audiovisuel »." },
        },
        required: ["slug"],
      },
      execute: async (args) => {
        const slug = String(args.slug ?? "").trim();
        if (!/^[a-z0-9-]+$/.test(slug)) return { opened: false, error: "Slug invalide." };
        router.push(`/blog/${slug}`);
        return { opened: true, url: `${window.location.origin}/blog/${slug}` };
      },
    });

    return () => controller.abort();
  }, [router]);

  return null;
}
