import type { MetadataRoute } from "next";
import { site } from "@/data/navigation";
import { getAllFormationSlugs } from "@/data/formations";
import { getAllPostSlugs, getBlogPageCount } from "@/data/posts";
import { team } from "@/data/team";
import { gumpPhotos } from "@/data/gump";

/** ISR : le contenu éditable depuis /admin est rafraîchi au plus tard 1 h après publication. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/formations",
    "/planning",
    "/methode",
    "/financement",
    "/temoignages",
    "/contact",
    "/blog",
    "/mentions-legales",
    "/politique-confidentialite",
    "/accessibilite",
  ].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
    // Portraits des formateurs déclarés pour Google Images.
    ...(path === "/methode"
      ? {
          images: [
            ...team.flatMap((m) => (m.image ? [`${site.url}${m.image}`] : [])),
            ...gumpPhotos.map((p) => `${site.url}${p.src}`),
          ],
        }
      : {}),
  }));

  const formationSlugs = await getAllFormationSlugs();
  const formationRoutes = formationSlugs.map((slug) => ({
    url: `${site.url}/formations/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const postSlugs = await getAllPostSlugs();
  const postRoutes = postSlugs.map((slug) => ({
    url: `${site.url}/blog/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Pages 2 et suivantes du blog : sans elles, les articles au-dela de la
  // premiere page ne sont atteignables que par le lien "Suivant".
  const blogPageCount = await getBlogPageCount();
  const blogPaginationRoutes = Array.from({ length: Math.max(0, blogPageCount - 1) }, (_, i) => ({
    url: `${site.url}/blog/page/${i + 2}`,
    changeFrequency: "weekly" as const,
    priority: 0.4,
  }));

  return [
    ...staticRoutes,
    ...formationRoutes,
    ...postRoutes,
    ...blogPaginationRoutes,
  ];
}
