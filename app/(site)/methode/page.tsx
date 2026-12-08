import type { Metadata } from "next";
import { Hammer, Layers, MessagesSquare, Target } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import StepTimeline from "@/components/sections/StepTimeline";
import TestimonialQuote from "@/components/sections/TestimonialQuote";
import CTASection from "@/components/sections/CTASection";
import IconFeature from "@/components/cards/IconFeature";
import TeamCard from "@/components/cards/TeamCard";
import GumpPartnership from "@/components/sections/GumpPartnership";
import Reveal from "@/components/ui/Reveal";
import { team } from "@/data/team";
import { testimonials } from "@/data/testimonials";
import JsonLd from "@/components/ui/JsonLd";
import { buildMetadata, breadcrumbJsonLd, teamJsonLd } from "@/lib/seo";
import type { Step } from "@/types";

export const metadata: Metadata = buildMetadata({
  title: "Notre pédagogie par la pratique",
  description:
    "La méthode Hors Champ : apprendre par la pratique, progresser par l'expérience. Nos formateurs en activité et notre partenaire à Paris, le studio de post-production Gump.",
  path: "/methode",
  keywords: [
    "pédagogie formation audiovisuelle",
    "formation audiovisuelle pratique",
    "apprendre à filmer",
    "formation vidéaste Paris",
    "studio de post-production Paris",
    "Gump",
  ],
});

const principles = [
  { icon: Hammer, title: "Apprendre en faisant", description: "La théorie au service de la pratique, jamais l'inverse. On manipule, on tourne, on recommence." },
  { icon: Layers, title: "Progresser par étapes", description: "Une montée en compétence structurée, où chaque acquis prépare le suivant." },
  { icon: MessagesSquare, title: "Échanger & partager", description: "Des petits groupes pour favoriser l'entraide, le regard des autres et les débriefings." },
  { icon: Target, title: "Créer avec intention", description: "Au-delà de la technique, développer un regard et des choix créatifs assumés." },
];

const progression: Step[] = [
  { title: "Découvrir", description: "Comprendre les fondamentaux et le vocabulaire du métier." },
  { title: "Maîtriser", description: "Acquérir les gestes techniques par la répétition encadrée." },
  { title: "Expérimenter", description: "Tester, se tromper et ajuster en conditions réelles." },
  { title: "Créer & réaliser", description: "Mener un projet abouti, de l'intention à la livraison." },
];

export default function MethodePage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Méthode", path: "/methode" },
        ])}
      />
      <JsonLd data={teamJsonLd(team)} />
      <PageHero
        label="À propos"
        title="Notre pédagogie"
        subtitle="Apprendre par la pratique, progresser par l'expérience."
        words={["APPRENDRE", "EXPÉRIMENTER", "CRÉER"]}
      />

      {/* 4 principes */}
      <Section>
        <SectionHeading
          label="Nos principes"
          index="·"
          title={<>Quatre principes pédagogiques</>}
          intro="Une approche terrain, concrète et humaine, pensée pour vous rendre autonome."
        />
        <div className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((p, i) => (
            <Reveal
              key={p.title}
              delay={i * 80}
              className="bg-paper p-6 lg:p-8"
            >
              <IconFeature icon={p.icon} title={p.title} description={p.description} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Progression */}
      <Section tone="paper" divider>
        <SectionHeading
          label="Progression"
          index="·"
          title={<>Une progression pédagogique claire</>}
        />
        <div className="mt-12">
          <StepTimeline steps={progression} columns={4} />
        </div>
      </Section>

      {/* Formateurs */}
      <Section divider id="formateurs">
        <SectionHeading
          label="L'équipe"
          index="·"
          title={<>Nos formateurs</>}
          intro="Des professionnels en activité, qui transmettent un métier qu'ils pratiquent au quotidien."
        />
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member, i) => (
            <Reveal key={member.slug} delay={(i % 4) * 80}>
              <TeamCard member={member} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Lieu & partenaire */}
      <GumpPartnership />

      {/* Témoignage */}
      <Section divider>
        <TestimonialQuote testimonial={testimonials[1]} />
      </Section>

      <CTASection
        title="Apprenez le métier par la pratique"
        intro="Découvrez nos formations audiovisuelles en présentiel à Paris."
        primary={{ label: "Découvrir les formations", href: "/formations" }}
        secondary={{ label: "Nous contacter", href: "/contact" }}
        words={["TERRAIN", "PRATIQUE"]}
      />
    </>
  );
}
