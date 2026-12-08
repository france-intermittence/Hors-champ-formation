import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import { GumpPhoto } from "@/components/sections/GumpPartnership";
import CTAButton from "@/components/ui/CTAButton";
import Reveal from "@/components/ui/Reveal";
import { gumpPhotos } from "@/data/gump";

/** Aperçu du studio partenaire sur l'accueil, renvoi vers /methode. */
export default function HomeStudioPreview() {
  return (
    <Section tone="ink">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          onDark
          label="Le lieu · Notre partenaire"
          index="·"
          title={<>Hors Champ × Gump</>}
          intro="Formez-vous avec le leader des studios de post-production à Paris : plateau fond vert, montage, mixage et étalonnage."
        />
        <CTAButton onDark href="/methode#gump" variant="secondary" arrow>
          En savoir plus<span className="sr-only"> sur le studio Gump</span>
        </CTAButton>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {gumpPhotos.slice(0, 3).map((photo, i) => (
          <Reveal key={photo.src} delay={i * 80}>
            <GumpPhoto photo={photo} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3]" />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
