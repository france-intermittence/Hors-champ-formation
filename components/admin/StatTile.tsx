import InfoTip from "@/components/admin/InfoTip";
import { pad2 } from "@/lib/utils";

interface StatTileProps {
  index: number;
  label: string;
  value: string;
  /** Évolution par rapport à la période précédente. */
  hint?: string;
  /** Explication affichée au survol du « i ». */
  info?: string;
}

export default function StatTile({ index, label, value, hint, info }: StatTileProps) {
  return (
    <div className="border border-line bg-paper p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted">{pad2(index)}</p>
        {info && <InfoTip text={info} align="right" />}
      </div>
      <p className="mt-3 font-display text-4xl uppercase leading-none text-ink">{value}</p>
      <p className="mt-2 font-condensed text-xs font-semibold uppercase tracking-wide2 text-muted">{label}</p>
      {hint && <p className="mt-3 font-mono text-xs text-muted">{hint}</p>}
    </div>
  );
}
