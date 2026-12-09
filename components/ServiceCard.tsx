import type { RoofingService } from "../lib/services";

interface Props {
  service: RoofingService;
  onSelect?: (service: RoofingService) => void;
  selectLabel?: string;
}

export default function ServiceCard({ service, onSelect, selectLabel }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white text-left shadow-sm">
      <div className="px-3 py-2.5">
        <p className="text-sm leading-snug font-bold text-ink">{service.title}</p>
        <p className="mt-1 text-sm font-extrabold text-brick">{service.priceLabel}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{service.text}</p>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(service)}
            className="mt-2.5 w-full rounded-lg bg-brick px-3 py-2 text-xs font-bold text-white transition hover:bg-crown-slate"
          >
            {selectLabel ?? "Ask about this one"}
          </button>
        )}
      </div>
    </div>
  );
}
