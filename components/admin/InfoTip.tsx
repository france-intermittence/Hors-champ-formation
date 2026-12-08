/** Petit « i » : l'explication s'affiche au survol, au clavier ou au toucher. */
export default function InfoTip({ text, align = "left" }: { text: string; align?: "left" | "right" }) {
  return (
    <span className="group/tip relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`Explication : ${text}`}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-muted font-mono text-[0.65rem] normal-case leading-none text-muted hover:border-ink hover:text-ink focus:border-ink focus:text-ink"
      >
        i
      </button>
      {/* Sur téléphone, la bulle s'ancre en bas d'écran pour ne jamais sortir du cadre. */}
      <span
        role="tooltip"
        className={`pointer-events-none fixed inset-x-4 bottom-4 z-30 hidden border border-ink bg-paper p-3 text-left font-sans text-xs font-normal normal-case leading-relaxed tracking-normal text-ink shadow-lg group-focus-within/tip:block group-hover/tip:block sm:absolute sm:inset-x-auto sm:bottom-auto sm:top-6 sm:w-64 ${
          align === "right" ? "sm:right-0" : "sm:left-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}
