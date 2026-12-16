// Synchronise la table `formations` avec le catalogue du code (data/formations.ts).
//
//   node --env-file=.env.local --experimental-strip-types scripts/sync-formations.mjs           (simulation)
//   node --env-file=.env.local --experimental-strip-types scripts/sync-formations.mjs --apply   (écrit en base)
//
// Fait, dans l'ordre : sauvegarde des lignes actuelles, ajout ou mise à jour des formations du catalogue,
// suppression des anciennes formations (celles de `legacyFormations`). Les articles de blog et les demandes
// reçues gardent l'ancien identifiant : le site le résout vers la formation équivalente.
import { register } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

// Résout l'alias « @/ » du projet pour charger data/formations.ts tel quel.
const root = new URL("../", import.meta.url).href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { return s.startsWith("@/") ? n(new URL(s.slice(2) + ".ts", ${JSON.stringify(root)}).href, c) : n(s, c); }`
    )
);

const apply = process.argv.includes("--apply");
const { formations, legacyFormations } = await import(new URL("data/formations.ts", root));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manque (utilisez --env-file=.env.local).");
const db = createClient(url, key);

const row = (f) => ({
  slug: f.slug,
  title: f.title,
  category: f.category,
  tag: f.tag || null,
  excerpt: f.excerpt,
  subtitle: f.subtitle,
  intro: f.intro,
  duration: f.duration,
  duration_days: f.durationDays,
  price: f.price ?? null,
  price_label: f.priceLabel || null,
  audience: f.audience || null,
  prerequisites: f.prerequisites || null,
  places: f.places || null,
  level: f.level,
  format: f.format,
  location: f.location,
  place: f.place || null,
  rhythm: f.rhythm,
  access_delay: f.accessDelay,
  accessibility: f.accessibility,
  featured: f.featured ?? false,
  objectives: f.objectives,
  content: f.content,
  methods: f.methods,
  evaluation: f.evaluation,
  image: f.image || null,
  image_alt: f.imageAlt || null,
  program_pdf_url: null,
  program_pdf_name: null,
});

const check = (label, { data, error }) => {
  if (error) throw new Error(`${label} : ${error.message}`);
  return data;
};

const current = check("lecture formations", await db.from("formations").select("*"));
const currentBySlug = new Map(current.map((r) => [r.slug, r]));
const wanted = new Set(formations.map((f) => f.slug));
const toRemove = current.filter((r) => !wanted.has(r.slug));

console.log(`Catalogue du code : ${formations.length} formations. En base : ${current.length}.`);
for (const f of formations) console.log(`  ${currentBySlug.has(f.slug) ? "mise à jour" : "ajout      "}  ${f.slug}`);
for (const r of toRemove) console.log(`  suppression  ${r.slug}${legacyFormations[r.slug] ? ` → redirigée vers ${legacyFormations[r.slug].to}` : " (inconnue du catalogue)"}`);

if (!apply) {
  console.log("\nSimulation seulement. Relancez avec --apply pour écrire en base.");
  process.exit(0);
}

// 1. Sauvegarde (hors dépôt).
const backupDir = new URL("../.backups/", import.meta.url);
mkdirSync(backupDir, { recursive: true });
const backup = new URL(`formations-${new Date().toISOString().replace(/[:.]/g, "-")}.json`, backupDir);
writeFileSync(backup, JSON.stringify({ formations: current }, null, 2));
console.log(`\nSauvegarde : ${backup.pathname}`);

// 2. Ajout / mise à jour.
check("upsert formations", await db.from("formations").upsert(formations.map(row), { onConflict: "slug" }));

// 3. Suppression des anciennes formations.
if (toRemove.length) {
  check("suppression", await db.from("formations").delete().in("slug", toRemove.map((r) => r.slug)));
}

const after = check("relecture", await db.from("formations").select("slug"));
console.log(`Terminé : ${after.length} formations en base.`);
