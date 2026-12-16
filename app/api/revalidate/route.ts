import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";

/**
 * Purge à la demande des pages qui listent le contenu du CMS.
 *
 * Les routes publiques sont en ISR 3600 s : sans cet appel, un article publié
 * depuis /admin ou depuis le workflow n8n n'apparaît dans /blog et dans le
 * sitemap qu'au bout d'une heure. Le workflow appelle donc cette route juste
 * après l'insertion.
 *
 * Auth par en-tête partagé plutôt que par cookie admin : l'appelant est une
 * machine, il n'a pas de session.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "REVALIDATE_SECRET absent." }, { status: 500 });
  }

  const provided = request.headers.get("x-revalidate-secret");
  // Comparaison à temps constant : évite de fuiter le secret octet par octet.
  if (!provided || !timingSafeEqual(provided, secret)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let slug: string | undefined;
  try {
    const body = (await request.json()) as { slug?: unknown };
    if (typeof body.slug === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(body.slug)) {
      slug = body.slug;
    }
  } catch {
    // Corps absent ou invalide : on purge quand même les pages de listing.
  }

  const paths = ["/", "/blog", "/formations", "/planning", "/sitemap.xml"];
  if (slug) paths.push(`/blog/${slug}`);

  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ revalidated: paths }, { status: 200 });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
