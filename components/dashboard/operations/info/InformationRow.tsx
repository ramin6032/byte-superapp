import type { LucideIcon } from "lucide-react";

export default function InformationRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm leading-6">
      <Icon size={24} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[#52759F]" />
      <span className="text-[#52759F]">{label}:</span>
      <span className="min-w-0 break-words font-medium"><bdi>{value}</bdi></span>
    </div>
  );
}

export function formatInformationDate(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "نامشخص";
  const match = value.trim().match(/^(\d{4}[/-]\d{1,2}[/-]\d{1,2})(?:[ T]+(\d{1,2}:\d{2}))?/);
  if (!match) return value.trim();
  return match[2] ? `${match[2]} - ${match[1]}` : match[1];
}
