"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import ContactForm from "@/components/forms/ContactForm";

interface QuickLeadDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Le formulaire de la page Contact, ouvrable depuis n'importe quelle page :
 * plein écran sur mobile, panneau en bas à droite sinon.
 */
export default function QuickLeadDialog({ open, onClose }: QuickLeadDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sent = useRef(false);
  const [formations, setFormations] = useState<{ slug: string; title: string }[]>([]);
  // La saisie est conservée si l'on ferme ; le formulaire n'est remis à zéro qu'après un envoi.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      dialog.close();
      if (sent.current) {
        sent.current = false;
        setFormKey((key) => key + 1);
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || formations.length) return;
    fetch("/api/formations")
      .then((res) => (res.ok ? res.json() : []))
      .then(setFormations)
      .catch(() => {});
  }, [open, formations.length]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quick-lead-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Clic sur le fond assombri.
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-canvas p-0 text-ink backdrop:bg-ink/60 sm:bottom-6 sm:left-auto sm:right-6 sm:top-auto sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:w-[36rem] sm:border sm:border-ink"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-ink px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-canvas">
        <h2 id="quick-lead-title" className="font-display text-3xl uppercase leading-none">
          Votre demande
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le formulaire"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-canvas/40 transition-colors hover:bg-canvas hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
        <ContactForm
          key={formKey}
          formations={formations}
          idPrefix="ql-"
          trackLabel="quick-lead-submit"
          onSent={() => {
            sent.current = true;
          }}
        />
      </div>
    </dialog>
  );
}
