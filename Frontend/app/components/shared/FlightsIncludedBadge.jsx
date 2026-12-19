import { Plane } from "lucide-react";

export default function FlightsIncludedBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[rgba(214,174,60,0.55)] bg-[rgba(8,8,10,0.78)] px-2.5 py-1 font-[family-name:var(--font-dm-sans)] text-[10px] font-bold uppercase tracking-[0.08em] text-[#FBF8F1] ${className}`}
    >
      <Plane className="h-3 w-3 shrink-0 text-[#D6AE3C]" aria-hidden="true" />
      <span className="truncate">Flights included</span>
    </span>
  );
}
