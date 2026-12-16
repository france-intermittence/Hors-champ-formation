import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/layout/Section";
import CTASection from "@/components/sections/CTASection";
import PlanningExplorer from "@/components/planning/PlanningExplorer";
import JsonLd from "@/components/ui/JsonLd";
import { planningCourses } from "@/data/planning";
import { getAllFormations } from "@/data/formations";
import { formatFormationPrice } from "@/lib/utils";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Planning des formations 2027",
  description:
    "Calendrier interactif des formations audiovisuelles Hors Champ à Paris, de février à juillet 2027 : montage, vidéaste, podcast, photo, écriture, acting.",
  path: "/planning",
  keywords: [
    "planning formation audiovisuelle 2027",
    "dates formation vidéo Paris",
    "formation montage Paris dates",
    "formation podcast Paris",
  ],
});

/** ISR : tarifs et fiches suivent le catalogue (modifiable depuis /admin), rafraîchis au plus tard 1 h après. */
export const revalidate = 3600;

export default async function PlanningPage() {
  const catalog = Object.fromEntries(
    (await getAllFormations()).map((f) => [f.slug, { price: formatFormationPrice(f), href: `/formations/${f.slug}` }]),
  );

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Planning", path: "/planning" },
        ])}
      />
      <PageHero
        label="Février → juillet 2027"
        title="Planning des formations"
        subtitle="Partez d'une formation ou d'une date : le calendrier fait le reste. Planning prévisionnel, susceptible d'évoluer. Studio Gump, 9 rue Victor Segalen, Paris 20e."
        words={["FILMER", "MONTER", "ÉCOUTER"]}
      />
      <Section>
        <PlanningExplorer catalog={catalog} />
      </Section>

      {/* Récapitulatif lisible sans interaction (référencement, impression). */}
      <Section tone="paper" divider>
        <h2 className="font-display text-display-md uppercase">Toutes les formations du planning</h2>
        <ul className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {planningCourses.map((c) => (
            <li key={c.id} className="bg-paper">
              <a href={`/planning?formation=${c.id}`} className="group block h-full p-6 transition-colors hover:bg-ink hover:text-canvas">
                <h3 className="font-condensed text-lg font-semibold uppercase tracking-wide2">{c.name}</h3>
                <p className="mt-2 font-mono text-xs opacity-70">{c.duration} · {c.rhythm}</p>
                <p className="mt-3 text-sm">{c.schedule}</p>
              </a>
            </li>
          ))}
          {/* Complète la dernière ligne de la grille. */}
          <li className="hidden bg-paper sm:block lg:col-span-2" aria-hidden />
        </ul>
      </Section>

      <CTASection
        title="Une date vous convient ?"
        intro="Contactez-nous pour réserver votre place ou préparer votre financement."
        primary={{ label: "Nous contacter", href: "/contact" }}
        secondary={{ label: "Voir les formations", href: "/formations" }}
        words={["ACTION", "MOTEUR"]}
      />
    </>
  );
}
