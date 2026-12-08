import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import TeamCard from "@/components/cards/TeamCard";
import CTAButton from "@/components/ui/CTAButton";
import Reveal from "@/components/ui/Reveal";
import { team } from "@/data/team";

/** Aperçu de l'équipe sur l'accueil : quatre portraits, renvoi vers /methode. */
export default function HomeTeamPreview() {
  return (
    <Section divider>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          label="L'équipe"
          index="·"
          title={<>Nos formateurs</>}
          intro="Des professionnels en activité, qui transmettent un métier qu'ils pratiquent."
        />
        <CTAButton href="/methode#formateurs" variant="secondary" arrow>
          En savoir plus<span className="sr-only"> sur nos formateurs</span>
        </CTAButton>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {team.slice(0, 4).map((member, i) => (
          <Reveal key={member.slug} delay={i * 80}>
            <TeamCard member={member} compact />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
