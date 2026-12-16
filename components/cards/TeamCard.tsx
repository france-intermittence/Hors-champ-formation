import Image from "next/image";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import { planningCourses } from "@/data/planning";
import type { TeamMember } from "@/types";

const sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

/** Fiche formateur : portrait N&B, portrait couleur au survol (ou au toucher / clavier). */
export default function TeamCard({
  member,
  compact = false,
}: {
  member: TeamMember;
  /** Aperçu (accueil) : photo, nom et métier seulement. */
  compact?: boolean;
}) {
  return (
    <figure id={compact ? undefined : member.anchor} className="scroll-mt-28">
      {member.image ? (
        <div
          tabIndex={member.hoverImage ? 0 : undefined}
          className="group relative aspect-[4/5] overflow-hidden border border-line bg-ghost/20"
        >
          <Image
            src={member.image}
            alt={`${member.firstName}, ${member.role}, formateur audiovisuel chez Hors Champ Formation à Paris`}
            fill
            sizes={sizes}
            className="object-cover"
          />
          {member.hoverImage && (
            // Seconde vue du même portrait : alt vide pour ne pas l'annoncer deux fois.
            <Image
              src={member.hoverImage}
              alt=""
              fill
              sizes={sizes}
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100 motion-reduce:transition-none"
            />
          )}
        </div>
      ) : (
        <ImagePlaceholder
          ratio="portrait"
          className="!aspect-[4/5]"
          word={member.firstName}
          grid={false}
        />
      )}
      <figcaption className="mt-4">
        <h3 className="font-condensed text-lg font-semibold uppercase tracking-wide2">
          {member.firstName}
        </h3>
        <p className="text-sm text-muted">{member.role}</p>
        {!compact && <p className="mt-3 text-sm leading-relaxed">{member.bio}</p>}
        {!compact && member.courses.length > 0 && (
          <p className="mt-3 font-mono text-xs text-muted">
            Intervient sur :{" "}
            {member.courses.map((label, i) => {
              const course = planningCourses.find((c) => c.teamLabel === label);
              return (
                <span key={label}>
                  {i > 0 && ", "}
                  {course ? (
                    <a href={`/planning?formation=${course.id}`} className="underline underline-offset-4 hover:text-ink">
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </span>
              );
            })}
          </p>
        )}
      </figcaption>
    </figure>
  );
}
