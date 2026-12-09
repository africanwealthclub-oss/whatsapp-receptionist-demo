import type { Listing } from "../lib/listings";

interface Props {
  listing: Listing;
  onSelect?: (listing: Listing) => void;
  selectLabel?: string;
}

export default function ListingCard({ listing, onSelect, selectLabel }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white text-left shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-base px-3 py-2">
        <span className="rounded-full bg-burgundy px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
          Sample listing
        </span>
        <span className="text-[11px] font-semibold text-muted">
          {listing.kind === "house" ? "House" : "Land"}
        </span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-sm leading-snug font-bold text-ink">{listing.title}</p>
        <p className="mt-0.5 text-xs text-muted">{listing.location}</p>
        <p className="mt-1.5 text-sm font-extrabold text-burgundy">{listing.priceLabel}</p>
        <p className="mt-0.5 text-xs text-muted">{listing.facts}</p>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="mt-2.5 w-full rounded-lg bg-burgundy px-3 py-2 text-xs font-bold text-white transition hover:bg-burgundy-deep"
          >
            {selectLabel ?? "Ask about this one"}
          </button>
        )}
      </div>
    </div>
  );
}
