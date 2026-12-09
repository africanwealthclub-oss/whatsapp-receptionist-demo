// ALL DATA IN THIS FILE IS FICTIONAL SAMPLE DATA, invented for the demo.
// Nothing here is a real listing, price, location, or contact detail.

export type ListingKind = "house" | "land";

export interface Listing {
  id: string;
  kind: ListingKind;
  title: string;
  location: string;
  area: string;
  price: number;
  priceLabel: string;
  facts: string;
  note: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "sunrise-gardens",
    kind: "house",
    title: "4 Bedroom House — Sunrise Gardens",
    location: "Sunrise Gardens",
    area: "Sample estate",
    price: 620000,
    priceLabel: "GH₵620,000 · Negotiable",
    facts: "4 bed · 3 bath · 120×100 plot",
    note: "Sample listing — comfortable living areas, secure and peaceful setting.",
  },
  {
    id: "lakeview-estate",
    kind: "land",
    title: "Land — Lakeview Estate",
    location: "Lakeview Estate",
    area: "Sample estate",
    price: 95000,
    priceLabel: "GH₵95,000 · Per plot",
    facts: "Per plot · serviced plots, walled estate",
    note: "Sample listing — secure and peaceful environment.",
  },
  {
    id: "hillcrest-park",
    kind: "house",
    title: "6 Bedroom Mansion — Hillcrest Park",
    location: "Hillcrest Park",
    area: "Sample estate",
    price: 1850000,
    priceLabel: "GH₵1,850,000",
    facts: "6 bed · 6 bath · 100×100 plot",
    note: "Sample listing — spacious bedrooms, modern bathrooms, serene environment.",
  },
  {
    id: "riverside-court",
    kind: "house",
    title: "Uncompleted 5 Bedroom — Riverside Court",
    location: "Riverside Court",
    area: "Sample estate",
    price: 480000,
    priceLabel: "GH₵480,000 · Negotiable",
    facts: "5 bed · 3 bath · main street",
    note: "Sample listing — building materials on site.",
  },
  {
    id: "greenfield-heights",
    kind: "land",
    title: "Walled and Gated Land — Greenfield Heights",
    location: "Greenfield Heights",
    area: "Sample estate",
    price: 1200000,
    priceLabel: "GH₵1,200,000",
    facts: "1 acre / 4 plots · documents available",
    note: "Sample listing — four walled and gated plots.",
  },
];

export const SERVICES = [
  {
    title: "Houses for Sale",
    text: "Marketing and sale of completed and uncompleted houses, homesites, and residential opportunities.",
  },
  {
    title: "Lands for Sale",
    text: "Marketing and sale of land for homesites, commercial use, and investment opportunities.",
  },
  {
    title: "Roofing Service",
    text: "Roof installation and roof repairs from experienced roofing contractors.",
  },
  {
    title: "General Construction",
    text: "Construction from foundation to finishing, renovation works, borehole drilling, and expert artisan services.",
  },
];

export const CONTACT = {
  whatsapp: "+233 20 000 0000",
  whatsappLabel: "+233 20 000 0000 (sample number)",
  whatsappLink:
    "https://wa.me/233200000000?text=Hello%20PrimeHomes%2C%20I%20would%20like%20to%20enquire%20about%20a%20property.",
  email: "hello@primehomes.sample",
  instagram: "@primehomesrealty",
  instagramNote: "@primehomesrealty (sample)",
  city: "Sample city",
};

export function formatGhs(n: number): string {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(n);
}
