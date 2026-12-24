"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MessageCircle, PenLine, Phone, X } from "lucide-react";
import { site } from "@/data/navigation";
import QuickLeadDialog from "@/components/forms/QuickLeadDialog";

const whatsappUrl = `https://wa.me/${site.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
  "Bonjour, je souhaite avoir des renseignements sur vos formations."
)}`;

const AUTO_OPEN_KEY = "hors-champ-quick-lead-auto";
const CONSENT_KEY = "hors-champ-cookie-consent";

const actions = [
  {
    label: "Message",
    hint: "Sur WhatsApp",
    href: whatsappUrl,
    icon: MessageCircle,
    track: "bubble-whatsapp",
    external: true,
  },
  {
    label: "Appel",
    hint: site.phoneDisplay,
    href: `tel:${site.phone}`,
    icon: Phone,
    track: "bubble-phone",
    external: false,
  },
];

/** Boutons flottants : demande rapide et contact direct (message WhatsApp ou appel). */
export default function ContactBubble() {
  const [open, setOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Ces pages affichent un CTA collant en bas sur mobile : on passe au-dessus.
  const aboveStickyCta = pathname === "/contact" || pathname.startsWith("/formations/");

  useEffect(() => {
    setOpen(false);
    setLeadOpen(false);
  }, [pathname]);

  // Ouverture automatique, une seule fois par visiteur : 15 s après l'arrivée,
  // et seulement une fois le choix sur les cookies fait (accepté ou refusé).
  useEffect(() => {
    if (pathname === "/contact") return;
    try {
      if (window.localStorage.getItem(AUTO_OPEN_KEY)) return;
    } catch {
      return;
    }
    let elapsed = false;
    const tryOpen = () => {
      if (!elapsed || !window.localStorage.getItem(CONSENT_KEY)) return;
      if (document.querySelector("dialog[open]")) return;
      window.localStorage.setItem(AUTO_OPEN_KEY, "1");
      setLeadOpen(true);
    };
    const timer = window.setTimeout(() => {
      elapsed = true;
      tryOpen();
    }, 15000);
    window.addEventListener("hors-champ-consent-saved", tryOpen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hors-champ-consent-saved", tryOpen);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`fixed right-4 z-50 flex flex-col items-end gap-3 sm:right-6 ${
        aboveStickyCta ? "bottom-24 lg:bottom-6" : "bottom-4 sm:bottom-6"
      }`}
    >
      <div
        id="contact-bubble-menu"
        className={`w-64 border border-ink bg-paper shadow-[0_20px_60px_rgba(0,0,0,0.18)] transition-all duration-200 motion-reduce:transition-none ${
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0"
        }`}
      >
        <p className="border-b border-ink bg-ink px-4 py-3 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas">
          Contact direct
        </p>
        <ul className="divide-y divide-line">
          {actions.map(({ label, hint, href, icon: Icon, track, external }) => (
            <li key={label}>
              <a
                href={href}
                data-track={track}
                onClick={() => setOpen(false)}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-3 px-4 py-3 text-ink transition-colors hover:bg-ink hover:text-canvas focus-visible:bg-ink focus-visible:text-canvas"
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="flex-1">
                  <span className="block font-condensed text-base font-semibold uppercase tracking-wide2">
                    {label}
                  </span>
                  <span className="block font-mono text-xs opacity-60">{hint}</span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setLeadOpen(true);
          }}
          aria-haspopup="dialog"
          data-track="quick-lead-open"
          className="inline-flex h-14 items-center gap-2 border border-ink bg-paper px-5 font-condensed text-sm font-semibold uppercase tracking-wide2 text-ink shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 hover:bg-ink hover:text-canvas motion-reduce:transition-none"
        >
          <PenLine className="h-4 w-4" aria-hidden />
          Demande rapide
        </button>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="contact-bubble-menu"
          aria-label={open ? "Fermer le contact direct" : "Contact direct : message ou appel"}
          data-track="bubble-toggle"
          className="inline-flex h-14 w-14 items-center justify-center border border-canvas bg-ink text-canvas shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-1 motion-reduce:transition-none"
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <MessageCircle className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      <QuickLeadDialog open={leadOpen} onClose={() => setLeadOpen(false)} />
    </div>
  );
}
