import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import CTASection from "@/components/sections/CTASection";
import BlogCard from "@/components/cards/BlogCard";
import Reveal from "@/components/ui/Reveal";
import Pagination from "@/components/ui/Pagination";
import JsonLd from "@/components/ui/JsonLd";
import { getPostsPage, getBlogPageCount } from "@/data/posts";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

/** ISR : le contenu éditable depuis /admin est rafraîchi au plus tard 1 h après publication. */
export const revalidate = 3600;
/** Une page créée après le build est rendue à la demande plutôt qu'en 404. */
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ page: string }>;
}

/** La page 1 vit sur /blog : on ne prérend que 2 et au-delà. */
export async function generateStaticParams() {
  const totalPages = await getBlogPageCount();
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: String(i + 2),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNumber = Number(page);

  return buildMetadata({
    title: `Journal Hors Champ — page ${pageNumber}`,
    description:
      "Conseils, retours d'expérience et ressources pour progresser en audiovisuel : tournage, cadrage, lumière, prise de son, montage et étalonnage.",
    path: `/blog/page/${pageNumber}`,
  });
}

export default async function BlogPaginatedPage({ params }: PageProps) {
  const { page } = await params;
  const pageNumber = Number(page);

  // Page 1 = /blog : on refuse le doublon d'URL plutôt que de servir deux fois
  // le même contenu sous deux adresses différentes.
  if (!Number.isInteger(pageNumber) || pageNumber < 2) notFound();

  const { posts, totalPages } = await getPostsPage(pageNumber);
  if (posts.length === 0) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: `Page ${pageNumber}`, path: `/blog/page/${pageNumber}` },
        ])}
      />
      <PageHero
        label={`Page ${pageNumber} sur ${totalPages}`}
        title="Journal Hors Champ"
        subtitle="Conseils, retours d'expérience et ressources pour progresser en audiovisuel et développer votre regard."
        words={["APPRENDRE", "TRANSMETTRE", "CRÉER", "CADRAGE"]}
      />

      <Section>
        <SectionHeading label="Tous les articles" index="·" title={<>Articles précédents</>} />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {posts.map((post, i) => (
            <Reveal key={post.slug} delay={i * 80}>
              <BlogCard post={post} />
            </Reveal>
          ))}
        </div>
        <Pagination currentPage={pageNumber} totalPages={totalPages} />
      </Section>

      <CTASection
        title="Envie de passer de la théorie à la pratique ?"
        intro="Nos formations se déroulent en présentiel à Paris, caméra en main."
        primary={{ label: "Voir les formations", href: "/formations" }}
        secondary={{ label: "Poser une question", href: "/contact" }}
        words={["TOURNER", "CRÉER"]}
      />
    </>
  );
}
