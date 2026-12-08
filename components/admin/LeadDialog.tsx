"use client";

import { useEffect, useRef } from "react";
import { Mail, MessageCircle, Phone, Trash2, X } from "lucide-react";
import { statusLabels, type LeadRow } from "@/components/admin/LeadsTable";

const labelClass = "font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted";
const actionClass =
  "inline-flex flex-1 items-center justify-center gap-2 border border-ink px-3 py-3 font-condensed text-xs font-semibold uppercase tracking-wide2 text-ink transition-colors hover:bg-ink hover:text-canvas";

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

/** Numéro au format attendu par wa.me (indicatif pays, sans « + »). */
function whatsappNumber(phone: string): string {
  return phone
    .replace(/\(0\)/, "")
    .replace(/[^\d+]/g, "")
    .replace(/^\+|^00/, "")
    .replace(/^0/, "33");
}

function pagePath(source: string | null): string {
  if (!source) return "";
  try {
    return new URL(source).pathname;
  } catch {
    return source;
  }
}

interface LeadDialogProps {
  lead: LeadRow;
  formationTitle: string;
  pending: boolean;
  onClose: () => void;
  onStatus: (status: LeadRow["status"]) => void;
  onDelete: () => void;
}

/** Fiche résumée d'un lead, ouverte depuis le tableau. */
export default function LeadDialog({ lead, formationTitle, pending, onClose, onStatus, onDelete }: LeadDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const details: [string, string][] = [
    ["Email", lead.email],
    ["Téléphone", lead.phone || "Non renseigné"],
    ["Profil", lead.profile || "Non renseigné"],
    ["Formation souhaitée", formationTitle],
    ["Reçu le", dateTime.format(new Date(lead.created_at))],
    ["Page d'origine", pagePath(lead.source_path) || "Inconnue"],
  ];

  return (
    <dialog
      ref={ref}
      aria-labelledby="lead-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto border border-ink bg-paper p-0 text-left text-ink backdrop:bg-ink/60"
    >
      <div className="flex items-start justify-between gap-4 bg-ink px-6 py-5 text-canvas">
        <div>
          <p className="font-condensed text-xs font-semibold uppercase tracking-wide2 text-ghost">
            {statusLabels[lead.status]}
          </p>
          <h2 id="lead-title" className="mt-1 break-words font-display text-3xl uppercase leading-none">
            {lead.firstname} {lead.lastname}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-canvas/40 transition-colors hover:bg-canvas hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="space-y-6 p-6">
        <div className="flex flex-wrap gap-2">
          {lead.phone && (
            <>
              <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className={actionClass}>
                <Phone className="h-4 w-4" aria-hidden />
                Appeler
              </a>
              <a
                href={`https://wa.me/${whatsappNumber(lead.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={actionClass}
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp
              </a>
            </>
          )}
          <a href={`mailto:${lead.email}`} className={actionClass}>
            <Mail className="h-4 w-4" aria-hidden />
            Email
          </a>
        </div>

        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className={labelClass}>{label}</dt>
              <dd className="mt-1 break-words text-sm">{value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <p className={labelClass}>Message</p>
          <p className="mt-2 whitespace-pre-wrap break-words border border-line bg-canvas p-4 text-sm leading-relaxed">
            {lead.message}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
          <label className={`flex items-center gap-3 ${labelClass}`}>
            Statut
            <select
              value={lead.status}
              disabled={pending}
              onChange={(e) => onStatus(e.target.value as LeadRow["status"])}
              className="border border-line bg-canvas px-3 py-2 font-sans text-sm font-normal normal-case tracking-normal text-ink outline-none focus:border-ink"
            >
              {(Object.keys(statusLabels) as LeadRow["status"][]).map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="inline-flex items-center gap-2 border border-line px-4 py-2.5 font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted transition-colors hover:border-red-600 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            Supprimer
          </button>
        </div>
      </div>
    </dialog>
  );
}
