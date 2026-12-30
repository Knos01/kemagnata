import { distanceInMeters } from "../shared/distance";
import { normalize } from "../shared/filters";
import type { ImportedPlace, OwnerPlace } from "../shared/place";
import { looksLikeFood } from "./food";
import { formatDate } from "./labels";
import { zipEntries } from "./zip";

/** One review of the export, ready to be added as a place that still has to be judged. */
export interface Candidate {
  place: ImportedPlace;
  stars: number | null;
  isFood: boolean;
}
export interface Export {
  candidates: Candidate[];
  /** Reviews without a name or a position: they cannot be put on the map. */
  skipped: string[];
}

type Fields = Record<string, unknown>;
const fields = (value: unknown): Fields =>
  typeof value === "object" && value !== null ? (value as Fields) : {};
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Null when this is not Google's list of reviews. */
export function parseReviews(json: string): Export | null {
  let features: unknown;
  try {
    features = fields(JSON.parse(json)).features;
  } catch {
    return null;
  }
  if (!Array.isArray(features)) return null;

  const reviews = features
    .map((feature) => ({
      properties: fields(fields(feature).properties),
      geometry: fields(fields(feature).geometry),
    }))
    // Starred places have the same format, without stars or text. Drafts were never published.
    .filter(
      ({ properties }) =>
        typeof properties.five_star_rating_published === "number" ||
        text(properties.review_text_published),
    );
  if (reviews.length === 0) return null;

  const candidates = new Map<string, Candidate>();
  const skipped: string[] = [];
  for (const { properties, geometry } of reviews) {
    const candidate = toCandidate(properties, geometry.coordinates);
    if (candidate) candidates.set(candidate.place.googleKey, candidate);
    else skipped.push(text(fields(properties.location).name) || "Posto senza nome");
  }
  return { candidates: [...candidates.values()], skipped };
}

function toCandidate(properties: Fields, coordinates: unknown): Candidate | null {
  const location = fields(properties.location);
  const name = text(location.name).slice(0, 120);
  const [lng, lat] = Array.isArray(coordinates) ? (coordinates as unknown[]) : [];
  if (!name || typeof lat !== "number" || typeof lng !== "number") return null;
  // Google writes 0, 0 when it does not know the position.
  if ((lat === 0 && lng === 0) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

  const rating = properties.five_star_rating_published;
  const stars = typeof rating === "number" ? rating : null;
  const answers = (Array.isArray(properties.questions) ? properties.questions : [])
    .map(fields)
    .map((item) => ({ question: text(item.question), answer: answerOf(item) }))
    .filter(({ question, answer }) => question && answer);
  const day = /^\d{4}-\d{2}-\d{2}/.exec(text(properties.date))?.[0];
  // The date is when the review was written, not when the owner ate there: it is not a visit.
  const origin = [
    stars !== null && `${stars} su 5`,
    day && `recensione del ${formatDate(day)}`,
  ].filter(Boolean);
  const note = [
    `Da Google Maps: ${origin.join(", ") || "recensione senza data"}.`,
    ...answers.map(({ question, answer }) => `${question}: ${answer}`),
  ];
  const country = countryName(text(location.country_code));

  return {
    stars,
    isFood: looksLikeFood(name, answers.map(({ question }) => question).join(" ")),
    place: {
      googleKey: googleKey(text(properties.google_maps_url)) || `${name}|${lat}|${lng}`,
      name,
      lat,
      lng,
      city: cityOf(text(location.address)).slice(0, 120),
      country,
      cuisine: "",
      priceLevel: null,
      verdict: "to_judge",
      vegetarianOptions: false,
      veganOptions: false,
      occasions: [],
      tags: [],
      review: text(properties.review_text_published).slice(0, 5000),
      privateNote: note.join("\n").slice(0, 5000),
    },
  };
}

function answerOf(item: Fields): string {
  if (typeof item.rating === "number") return `${item.rating} su 5`;
  const several = Array.isArray(item.selected_options) ? item.selected_options : [];
  return text(item.selected_option) || several.map(text).join(", ") || text(item.text_answer);
}

/** The number Google gives to a place: its links write it in two ways. */
export function googleKey(url: string): string {
  const hex = /0x[0-9a-f]+:(0x[0-9a-f]+)/i.exec(url)?.[1];
  const decimal = /[?&]cid=(\d+)/.exec(url)?.[1];
  return hex ? BigInt(hex).toString() : (decimal ?? url.slice(0, 500));
}

function countryName(code: string): string {
  if (!/^[A-Z]{2}$/i.test(code)) return "";
  return new Intl.DisplayNames(["it"], { type: "region" }).of(code.toUpperCase()) ?? "";
}

/** The city in "Via Finta 1, 20100 Milano MI, Italia". Empty when it is not clear. */
export function cityOf(address: string): string {
  const parts = address
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length > 1 && !/\d/.test(parts.at(-1)!)) parts.pop(); // The country.
  for (let index = parts.length - 1; index >= 0; index--) {
    const part = parts[index]!;
    if (index === 0 && !/^\d{4,5}\s/.test(part)) return ""; // The street.
    // Postal codes, and short codes such as "MI" or "NY".
    const words = part
      .split(/\s+/)
      .filter((word) => !/\d/.test(word) && !/^[A-Z]{2,3}$/.test(word));
    if (words.length > 0) return words.join(" ");
  }
  return "";
}

const SAME_AREA_METERS = 500;
const SAME_NAME_METERS = 20_000; // Positions set by hand can be rough.

/** Whether the place was already imported, or was perhaps written by hand. */
export function alreadyThere(place: ImportedPlace, known: readonly OwnerPlace[]) {
  const imported = known.find((other) => other.googleKey === place.googleKey);
  if (imported) return { kind: "imported" as const, name: imported.name };
  const plain = (name: string) => normalize(name).replace(/[^\p{L}\p{N}]+/gu, "");
  const name = plain(place.name);
  const similar = known.find((other) => {
    const otherName = plain(other.name);
    if (!name || !otherName) return false;
    const meters = distanceInMeters(place, other);
    if (name === otherName) return meters < SAME_NAME_METERS;
    return meters < SAME_AREA_METERS && (name.includes(otherName) || otherName.includes(name));
  });
  return similar ? { kind: "similar" as const, name: similar.name } : null;
}

/** Read the zip of Google Takeout, or the file of reviews inside it. */
export async function readExport(file: Blob): Promise<Export | null> {
  const start = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  const isZip = start[0] === 0x50 && start[1] === 0x4b;
  if (!isZip) return parseReviews(await file.text());

  // The name of the file depends on the language of the account.
  const isLikely = (name: string) => /review|recension/i.test(name);
  const files = (await zipEntries(file))
    .filter(({ name }) => /\.(geo)?json$/i.test(name))
    .sort((a, b) => Number(isLikely(b.name)) - Number(isLikely(a.name)));
  for (const entry of files) {
    const found = parseReviews(await entry.text());
    if (found) return found;
  }
  return null;
}
