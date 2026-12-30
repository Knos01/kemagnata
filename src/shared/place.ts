import { z } from "zod";

export const VERDICTS = ["recommended", "not_convinced", "to_judge"] as const;
export type Verdict = (typeof VERDICTS)[number];

const shortText = z.string().trim().max(120);
const longText = z.string().trim().max(5000);
const labels = z
  .array(z.string().trim().toLowerCase().min(1).max(40))
  .max(20)
  .transform((values) => [...new Set(values)]);

/** What the owner sends to create or replace a place. Only name and position are required. */
export const placeInputSchema = z.object({
  name: shortText.min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  city: shortText.default(""),
  country: shortText.default(""),
  cuisine: shortText.default(""),
  priceLevel: z.number().int().min(1).max(4).nullable().default(null),
  verdict: z.enum(VERDICTS).default("to_judge"),
  vegetarianOptions: z.boolean().default(false),
  veganOptions: z.boolean().default(false),
  occasions: labels.default([]),
  tags: labels.default([]),
  review: longText.default(""),
  privateNote: longText.default(""),
});
export type PlaceInput = z.infer<typeof placeInputSchema>;

/** Changed alone, so that a page opened long ago cannot bring old texts back. */
export const verdictInputSchema = z.object({ verdict: z.enum(VERDICTS) });

/** Places chosen from a Google Maps export. The key recognizes them at the next import. */
export const importSchema = z.object({
  places: z
    .array(placeInputSchema.extend({ googleKey: z.string().min(1).max(500) }))
    .min(1)
    .max(40),
});
export type ImportedPlace = z.infer<typeof importSchema>["places"][number];

export const visitInputSchema = z.object({
  visitedOn: z.iso.date(),
  note: longText.default(""),
});
export type VisitInput = z.infer<typeof visitInputSchema>;

/** The complete public contract: nothing outside this type may reach a guest. */
export interface GuestPlace {
  id: string;
  name: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  cuisine: string;
  priceLevel: number | null;
  vegetarianOptions: boolean;
  veganOptions: boolean;
  occasions: string[];
  tags: string[];
  review: string;
  visitedRecently: boolean;
  photos: { id: string }[];
}

export interface Visit {
  id: string;
  visitedOn: string;
  note: string;
}

export interface OwnerPlace extends GuestPlace {
  verdict: Verdict;
  privateNote: string;
  /** The Google Maps place it was imported from. */
  googleKey: string | null;
  visits: Visit[];
  photos: { id: string; visitId: string | null }[];
}
