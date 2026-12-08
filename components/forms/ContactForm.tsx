"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { UNDECIDED, fieldError, profiles, type LeadField } from "@/lib/validation/fields";

const fieldClass =
  "w-full border border-line bg-paper px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-muted focus:border-ink";
const labelClass =
  "mb-2 block font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted";

interface ContactFormProps {
  formations: { slug: string; title: string }[];
  /** Préfixe des identifiants, quand le formulaire apparaît deux fois sur une page. */
  idPrefix?: string;
  trackLabel?: string;
  onSent?: () => void;
}

export default function ContactForm({
  formations,
  idPrefix = "",
  trackLabel = "contact-form-submit",
  onSent,
}: ContactFormProps) {
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<LeadField, string>>>({});

  const message = useRef<HTMLTextAreaElement>(null);

  // Message prérempli depuis le planning (/contact?message=…), modifiable avant envoi.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("message");
    if (preset && message.current && !message.current.value) {
      message.current.value = preset.slice(0, 500);
    }
  }, []);

  const id = (name: string) => `${idPrefix}${name}`;

  /** Attributs communs d'un champ contrôlé à la sortie puis à chaque correction. */
  const check = (name: LeadField) => ({
    id: id(name),
    name,
    required: true,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? id(`${name}-error`) : undefined,
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      // Un champ encore vide n'est signalé qu'à l'envoi.
      if (value) setErrors((prev) => ({ ...prev, [name]: fieldError(name, value) }));
    },
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      setErrors((prev) => (prev[name] ? { ...prev, [name]: fieldError(name, value) } : prev));
    },
  });

  const errorFor = (name: LeadField) =>
    errors[name] ? (
      <p id={id(`${name}-error`)} className="mt-1.5 text-sm text-red-600" role="alert">
        {errors[name]}
      </p>
    ) : null;

  const showErrors = (form: HTMLFormElement, found: Partial<Record<LeadField, string>>) => {
    setErrors(found);
    const first = Object.keys(found).find((name) => found[name as LeadField]);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return Boolean(first);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const names: LeadField[] = [
      "lastname", "firstname", "email", "phone", "profile", "formation", "consent",
    ];
    const found = Object.fromEntries(
      names.map((name) => [name, fieldError(name, String(payload[name] ?? ""))])
    );
    if (showErrors(form, found)) return;
    setLoading(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 400) {
        const body = await res.json().catch(() => null);
        if (body?.fields && showErrors(form, body.fields)) return;
      }
      if (!res.ok) throw new Error("request-failed");
      setSent(true);
      onSent?.();
    } catch {
      setError("Une erreur est survenue. Merci de réessayer ou de nous contacter directement.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="viewfinder border border-ink bg-paper p-10 text-center">
        <Check className="mx-auto h-10 w-10 text-ink" aria-hidden />
        <h2 className="mt-6 font-display text-3xl uppercase">Demande envoyée</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Merci pour votre message. Nous revenons vers vous sous 48 heures
          ouvrées.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Honeypot anti-spam : champ invisible, doit rester vide */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={id("lastname")} className={labelClass}>
            Nom *
          </label>
          <input {...check("lastname")} autoComplete="family-name" className={fieldClass} />
          {errorFor("lastname")}
        </div>
        <div>
          <label htmlFor={id("firstname")} className={labelClass}>
            Prénom *
          </label>
          <input {...check("firstname")} autoComplete="given-name" className={fieldClass} />
          {errorFor("firstname")}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={id("email")} className={labelClass}>
            Email *
          </label>
          <input {...check("email")} type="email" autoComplete="email" className={fieldClass} />
          {errorFor("email")}
        </div>
        <div>
          <label htmlFor={id("phone")} className={labelClass}>
            Téléphone *
          </label>
          <input {...check("phone")} type="tel" inputMode="tel" autoComplete="tel" className={fieldClass} />
          {errorFor("phone")}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={id("profile")} className={labelClass}>
            Votre profil *
          </label>
          <select {...check("profile")} className={fieldClass} defaultValue="">
            <option value="" disabled>
              Sélectionnez…
            </option>
            {profiles.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errorFor("profile")}
        </div>
        <div>
          <label htmlFor={id("formation")} className={labelClass}>
            Formation souhaitée *
          </label>
          <select {...check("formation")} className={fieldClass} defaultValue="">
            <option value="" disabled>
              Sélectionnez…
            </option>
            <option value={UNDECIDED}>Je ne sais pas encore</option>
            {formations.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.title}
              </option>
            ))}
          </select>
          {errorFor("formation")}
        </div>
      </div>

      <div>
        <label htmlFor={id("message")} className={labelClass}>
          Votre message (facultatif)
        </label>
        <textarea
          ref={message}
          id={id("message")}
          name="message"
          maxLength={5000}
          rows={4}
          className={fieldClass}
          placeholder="Parlez-nous de votre projet, vos objectifs, vos disponibilités…"
        />
      </div>

      <label className="flex items-start gap-3 text-sm text-muted">
        <input
          type="checkbox"
          name="consent"
          required
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (e.target.checked) setErrors((prev) => ({ ...prev, consent: "" }));
          }}
          className="mt-1 h-4 w-4 shrink-0 accent-ink"
        />
        <span>
          J&apos;accepte que mes données soient utilisées pour traiter ma demande,
          conformément à la politique de confidentialité. *
        </span>
      </label>

      {errorFor("consent")}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        data-track={trackLabel}
        className="group inline-flex w-full items-center justify-center gap-3 bg-ink px-8 py-4 font-condensed text-sm font-semibold uppercase tracking-wide2 text-canvas transition-colors hover:bg-ink-deep disabled:opacity-50 sm:w-auto"
      >
        {loading ? "Envoi..." : "Envoyer ma demande"}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </button>
    </form>
  );
}
