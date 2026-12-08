import InfoTip from "@/components/admin/InfoTip";

export default function SectionTitle({ title, info }: { title: string; info: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 border-b border-ink pb-2 font-display text-2xl uppercase text-ink">
      {title}
      <InfoTip text={info} />
    </h2>
  );
}
