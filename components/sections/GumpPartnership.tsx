import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Section from "@/components/layout/Section";
import SectionHeading from "@/components/sections/SectionHeading";
import CTAButton from "@/components/ui/CTAButton";
import Chips from "@/components/ui/Chips";
import Reveal from "@/components/ui/Reveal";
import YouTubeFacade from "@/components/ui/YouTubeFacade";
import { gumpPhotos, gumpStats, gumpUrl } from "@/data/gump";

const arguments_ = [
  {
    title: "Un vrai lieu de production",
    text: "Gump accompagne des projets pour le cinéma, la télévision et les plateformes. Vous n’apprenez pas dans une salle de classe : vous apprenez dans un lieu où l’on fabrique des images et du son pour de bon.",
  },
  {
    title: "Toute la chaîne sous un même toit",
    text: "Tournage sur fond vert, montage image, montage son, mixage, étalonnage : le studio réunit les étapes qui mènent d’une intention à un film livré. Un cadre idéal pour comprendre comment chaque métier prépare le suivant.",
  },
  {
    title: "Les standards du métier",
    text: "Salles traitées acoustiquement, écrans de projection, cyclorama : vous prenez vos repères dans un environnement professionnel, celui que vous retrouverez sur vos prochains projets.",
  },
];

const equipment = [
  "Caméras",
  "Jeu d'objectifs",
  "Éclairages LED",
  "Matériel son",
  "Suites de montage",
  "Stations d'étalonnage",
  "Trépieds & accessoires",
  "Espace de tournage",
];

/** Photo N&B qui passe en couleur au survol (ou au toucher / clavier). */
export function GumpPhoto({
  photo,
  sizes,
  className,
}: {
  photo: (typeof gumpPhotos)[number];
  sizes: string;
  className: string;
}) {
  return (
    <figure
      tabIndex={0}
      className={`group relative overflow-hidden border border-canvas/15 ${className}`}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        className="object-cover grayscale contrast-110 transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:contrast-100 group-focus:grayscale-0 group-focus:contrast-100 motion-reduce:transition-none"
      />
      <figcaption className="absolute bottom-3 left-3 bg-canvas/90 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-wide2 text-ink">
        {photo.label}
      </figcaption>
    </figure>
  );
}

export default function GumpPartnership() {
  const [hero, ...gallery] = gumpPhotos;

  return (
    <Section tone="ink" id="gump">
      <SectionHeading
        onDark
        label="Le lieu · Notre partenaire"
        index="·"
        title={<>Formez-vous là où les films se finissent</>}
        intro="Hors Champ Formation travaille avec Gump, le leader des studios de post-production à Paris."
      />

      <Reveal className="mt-12">
        <GumpPhoto photo={hero} sizes="(min-width: 1440px) 1312px, 100vw" className="aspect-[16/9] lg:aspect-[21/9]" />
      </Reveal>

      <dl className="mt-6 grid grid-cols-2 gap-px border border-canvas/15 bg-canvas/15 sm:grid-cols-3 lg:grid-cols-6">
        {gumpStats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end bg-ink-deep p-5">
            <dt className="mt-2 font-condensed text-xs font-semibold uppercase tracking-wide2 text-ghost">
              {stat.label}
            </dt>
            <dd className="font-display text-5xl leading-none">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-5 text-lg leading-relaxed text-ghost">
          <h3 className="flex flex-wrap items-center gap-x-4 gap-y-3 font-display text-4xl uppercase leading-none text-canvas">
            Hors Champ ×
            <Image
              src="/gump/gump-logo-blanc.png"
              alt="Gump"
              width={937}
              height={342}
              className="h-9 w-auto"
            />
          </h3>
          <p>
            Un métier de l’image ne s’apprend pas devant des diapositives. Il
            s’apprend face à un écran de projection, derrière des enceintes de
            monitoring, sous un grill de projecteurs. C’est pour cela que Hors
            Champ Formation s’est associé à{" "}
            <a href={gumpUrl} target="_blank" rel="noopener" className="text-canvas underline underline-offset-4">
              Gump, studio de post-production à Paris
            </a>
            .
          </p>
          <p>
            Dans l’est parisien, Gump déploie 1 100 m² sur deux sites consacrés à
            la post-production et au tournage. Notre adresse, au 9 rue Victor
            Segalen (Paris 20e), est aussi celle de son site Saint-Blaise : la
            formation et la production se côtoient.
          </p>
          <p>
            Notre promesse tient en une phrase : vous former avec des
            professionnels en activité, dans un lieu où le métier se pratique.
          </p>
        </div>
        <ul className="border-t border-canvas/15">
          {arguments_.map((item, i) => (
            <li key={item.title} className="flex gap-5 border-b border-canvas/15 py-6">
              <span className="font-mono text-xs text-ghost" aria-hidden>
                0{i + 1}
              </span>
              <div>
                <h3 className="font-condensed text-lg font-semibold uppercase tracking-wide2">
                  {item.title}
                </h3>
                <p className="mt-2 leading-relaxed text-ghost">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>


      <div id="mal-barre" className="mt-20 scroll-mt-28 grid items-center gap-10 border-t border-canvas/15 pt-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <Reveal>
          <YouTubeFacade
            videoId="MfKZpfIqLi0"
            title="Mal Barré, court métrage — Nikon Film Festival 2024"
            poster="/malbarre/mal-barre-court-metrage-nikon-film-festival-2024.webp"
            sizes="(min-width: 1024px) 700px, 100vw"
          />
        </Reveal>
        <div className="space-y-5 text-lg leading-relaxed text-ghost">
          <p className="font-condensed text-xs font-semibold uppercase tracking-label text-ghost">
            Entouré de professionnels primés
          </p>
          <h3 className="font-display text-4xl uppercase leading-none text-canvas">
            Mal Barré, Prix du meilleur montage
          </h3>
          <p>
            Votre formateur Solal Elmosnino a reçu le{" "}
            <strong className="font-semibold text-canvas">Prix du meilleur montage au Nikon Film Festival 2024</strong>{" "}
            avec « Mal Barré », court métrage de 2 min 20 coréalisé avec Paul
            Orlowski, sur le thème imposé du feu, parmi plus de 2 700 films en
            compétition.
          </p>
          <p>
            Chez Hors Champ, vous apprenez auprès de gens qui font : des
            réalisateurs et techniciens en activité, dont certains sont
            récompensés par l’un des plus grands festivals de courts métrages en
            France.
          </p>
          <a
            href="https://www.youtube.com/watch?v=MfKZpfIqLi0"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas underline underline-offset-4"
          >
            Voir sur YouTube
            <ArrowUpRight className="h-4 w-4" aria-hidden />
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {gallery.map((photo, i) => (
          <Reveal key={photo.src} delay={(i % 4) * 80}>
            <GumpPhoto photo={photo} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3]" />
          </Reveal>
        ))}
      </div>

      <div className="mt-12 [&_li]:border-canvas/25 [&_li]:bg-transparent [&_li]:text-canvas">
        <p className="mb-4 font-mono text-xs uppercase tracking-wide2 text-ghost">
          Le matériel de la formation
        </p>
        <Chips items={equipment} />
      </div>

      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <CTAButton onDark href={gumpUrl} target="_blank" arrow={false} dataTrack="partenaire-gump">
          <span className="inline-flex items-center gap-3">
            Découvrir le studio Gump
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
          <span className="sr-only"> (nouvel onglet)</span>
        </CTAButton>
        <CTAButton onDark variant="secondary" href="/contact">
          Nous contacter
        </CTAButton>
      </div>
    </Section>
  );
}
