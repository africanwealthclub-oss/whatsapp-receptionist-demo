// Crown Roofing Co — services and contact details for the live example
// inside the Nosyra Receptionist product site. Prices in GBP, checked
// against UK roofing cost guides (MyBuilder / Checkatrade, Dec 2026).
//
// NOTE: the price list is deliberately incomplete — chimney and flashing
// work has NO price here. The receptionist must never invent one: when a
// visitor asks what a chimney repair costs, Sarah says she does not know
// and brings James in. That is the strictness the workflow is built to prove.

export interface RoofingService {
  id: string;
  title: string;
  priceFrom: number;
  priceLabel: string;
  text: string;
  keywords: string[];
}

export const SERVICES: RoofingService[] = [
  {
    id: "leak-repair",
    title: "Leak repair",
    priceFrom: 180,
    priceLabel: "from £180",
    text: "Find and fix the leak, tiles and flashing checked.",
    keywords: ["leak", "leaking", "drip", "water coming", "damp"],
  },
  {
    id: "guttering",
    title: "Guttering & downpipes",
    priceFrom: 350,
    priceLabel: "from £350",
    text: "Repair or replace gutters, downpipes, fascias and soffits.",
    keywords: ["gutter", "downpipe", "fascia", "soffit"],
  },
  {
    id: "flat-roof",
    title: "Flat roof replacement",
    priceFrom: 1800,
    priceLabel: "from £1,800",
    text: "Felt, EPDM rubber or GRP fibreglass — built to last.",
    keywords: ["flat roof", "felt", "epdm", "rubber roof", "fibreglass", "grp"],
  },
  {
    id: "re-roof",
    title: "Full re-roof",
    priceFrom: 5500,
    priceLabel: "from £5,500",
    text: "Strip, re-felt, re-batten and re-tile or re-slate the whole roof.",
    keywords: ["re-roof", "reroof", "new roof", "replace the roof", "whole roof"],
  },
  {
    id: "inspection",
    title: "Roof inspection & report",
    priceFrom: 95,
    priceLabel: "from £95",
    text: "A full look over the roof with photos and a written report.",
    keywords: ["inspection", "survey", "report", "check the roof", "look at"],
  },
];

export const AREAS = ["Leeds", "Bradford", "Huddersfield", "Halifax", "York", "Harrogate"];

export const ROOF_TYPES = ["Pitched — tiles", "Slate", "Flat roof", "Felt"];

export const CONTACT = {
  name: "Crown Roofing Co",
  tagline: "Roofs built to last.",
  phone: "0113 490 0123",
  email: "hello@crownroofing.co.uk",
  city: "Leeds, West Yorkshire",
  owner: "James",
  receptionist: "Sarah",
};

export function findService(text: string): RoofingService | null {
  const lower = text.toLowerCase();
  for (const s of SERVICES) {
    for (const k of s.keywords) {
      if (lower.includes(k)) return s;
    }
  }
  return null;
}

export function formatGbp(n: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);
}
