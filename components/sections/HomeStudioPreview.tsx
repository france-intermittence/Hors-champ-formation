import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import { GumpPhoto } from "@/components/sections/GumpPartnership";
import CTAButton from "@/components/ui/CTAButton";
import Reveal from "@/components/ui/Reveal";
import YouTubeFacade from "@/components/ui/YouTubeFacade";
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
          title={
            <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-3">
              Hors Champ ×
              <Image
                src="/gump/gump-logo-blanc.png"
                alt="Gump"
                width={937}
                height={342}
                className="h-[0.9em] w-auto"
              />
            </span>
          }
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

      <div className="mt-16 grid items-center gap-10 border-t border-canvas/15 pt-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <Reveal>
          <YouTubeFacade
            videoId="MfKZpfIqLi0"
            title="Mal Barré, court métrage — Nikon Film Festival 2024"
            poster="/malbarre/mal-barre-court-metrage-nikon-film-festival-2024.webp"
            sizes="(min-width: 1024px) 700px, 100vw"
          />
        </Reveal>
        <div className="space-y-4 text-lg leading-relaxed text-ghost">
          <p className="font-condensed text-xs font-semibold uppercase tracking-label">
            Entouré de professionnels primés
          </p>
          <h3 className="font-display text-3xl uppercase leading-none text-canvas lg:text-4xl">
            Mal Barré, Prix du meilleur montage
          </h3>
          <p>
            Votre formateur Solal a reçu le Prix du meilleur montage au
            Nikon Film Festival 2024 avec « Mal Barré », coréalisé avec Paul
            Orlowski. Chez Hors Champ, vous apprenez auprès de gens qui font.
          </p>
          <a
            href="/methode#mal-barre"
            className="inline-flex items-center gap-2 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas underline underline-offset-4"
          >
            Découvrir l’histoire du film
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </Section>
  );
}
