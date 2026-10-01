import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ArrowUpRight, Instagram, Linkedin, Youtube } from "lucide-react";
import { site, footerNav } from "@/data/navigation";
import Container from "./Container";

export default function Footer() {
  const year = 2026;

  return (
    <footer className="bg-ink-deep text-canvas">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Marque + baseline */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="Hors Champ Formation — accueil"
              className="inline-flex items-center gap-4 focus-visible:outline-canvas"
            >
              <span className="relative h-16 w-16 shrink-0 overflow-hidden">
                <Image
                  src="/brand/logo-horschamp.png"
                  alt="Hors Champ Formation"
                  fill
                  sizes="64px"
                  className="object-contain invert"
                />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-3xl uppercase">
                  Hors Champ
                </span>
                <span className="mt-1 font-condensed text-xs font-semibold uppercase tracking-label text-ghost">
                  Formation audiovisuelle
                </span>
              </span>
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ghost">
              {site.baseline} Formations audiovisuelles en présentiel à Paris,
              orientées vers la pratique.
            </p>

            {/* Réseaux sociaux */}
            <ul className="mt-6 flex gap-3">
              {[
                { href: site.social.instagram, label: "Instagram", Icon: Instagram },
                { href: site.social.linkedin, label: "LinkedIn", Icon: Linkedin },
                { href: site.social.youtube, label: "YouTube", Icon: Youtube },
              ].map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Hors Champ Formation sur ${label}`}
                    className="inline-flex h-10 w-10 items-center justify-center border border-canvas/20 text-canvas/80 transition-colors hover:border-canvas hover:text-canvas focus-visible:outline-canvas"
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8 max-w-xs border-t border-canvas/15 pt-6 text-xs leading-relaxed text-ghost">
              {/* Logo officiel Qualiopi (actions de formation) : fichier fourni, non modifié,
                  posé sur fond blanc pour respecter sa charte. */}
              <Image
                src="/brand/qualiopi-actions-de-formation.webp"
                alt="Qualiopi, processus certifié, République française"
                width={800}
                height={500}
                sizes="176px"
                className="mb-4 h-auto w-44 bg-white"
              />
              <p>
                La certification qualité a été délivrée au titre de la catégorie
                d’action suivante : <span className="text-canvas">Actions de formation.</span>
              </p>
              <p className="mt-3">NDA : 11757613375</p>
            </div>
          </div>

          {/* Colonnes de liens */}
          {footerNav.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="lg:col-span-2"
            >
              <p className="font-condensed text-xs font-semibold uppercase tracking-label text-ghost">
                {group.title}
              </p>
              <ul className="mt-5 space-y-3">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center text-sm text-canvas/80 transition-colors hover:text-canvas focus-visible:outline-canvas"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Coordonnées */}
          <div className="lg:col-span-4">
            <p className="font-condensed text-xs font-semibold uppercase tracking-label text-ghost">
              Nous contacter
            </p>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ghost" aria-hidden />
                <span className="text-canvas/80">
                  {site.address.street}
                  <br />
                  {site.address.zip} {site.address.city}, {site.address.country}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-ghost" aria-hidden />
                <a
                  href={`mailto:${site.email}`}
                  data-track="footer-email"
                  className="text-canvas/80 transition-colors hover:text-canvas focus-visible:outline-canvas"
                >
                  {site.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-ghost" aria-hidden />
                <a
                  href={`tel:${site.phone}`}
                  data-track="footer-phone"
                  className="text-canvas/80 transition-colors hover:text-canvas focus-visible:outline-canvas"
                >
                  {site.phoneDisplay}
                </a>
              </li>
            </ul>

            <Link
              href="/contact"
              data-track="footer-appointment"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas focus-visible:outline-canvas"
            >
              Prendre rendez-vous
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>

        {/* Bas de footer */}
        <div className="mt-16 grid gap-6 border-t border-canvas/15 pt-8 text-xs leading-relaxed text-ghost lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
          <div className="space-y-1">
            <p>© {year} MAL BARRÉ — {site.name}. Tous droits réservés.</p>
            <p>SIREN : 949 290 092</p>
            <p>
              Déclaration d’activité enregistrée sous le numéro 11757613375
              auprès du préfet de région d’Île-de-France.
            </p>
            <p>Cet enregistrement ne vaut pas agrément de l’État.</p>
            <p>Réalisé par Webfityou.</p>
          </div>
          <div className="flex flex-wrap items-start gap-x-6 gap-y-1 lg:justify-end">
            <Link href="/mentions-legales" className="inline-flex min-h-11 items-center hover:text-canvas focus-visible:outline-canvas">
              Mentions légales
            </Link>
            <Link href="/politique-confidentialite" className="inline-flex min-h-11 items-center hover:text-canvas focus-visible:outline-canvas">
              Politique de confidentialité
            </Link>
            <Link href="/accessibilite" className="inline-flex min-h-11 items-center hover:text-canvas focus-visible:outline-canvas">
              Accessibilité
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
