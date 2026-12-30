import { normalize } from "./filters";
import type { GuestPlace } from "./place";

export type Vote = "liked" | "disliked";
/** Votes of one guest, by place id. */
export type Votes = Record<string, Vote>;

export interface Suggestion {
  place: GuestPlace;
  /** The liked place that resembles this one most, and what they share. */
  because: GuestPlace;
  shared: string[];
}

export const VOTES_FOR_AFFINITY = 3;

type Trait = { kind: keyof typeof WEIGHTS; value: string; label: string };

/** Food says more about taste than the price or the company. */
const WEIGHTS = { cuisine: 3, tag: 2, occasion: 1, price: 1 };
/** Two imaginary neutral votes: a single vote must not count as certainty. */
const NEUTRAL_VOTES = 2;

function traits(place: GuestPlace): Trait[] {
  const all: Trait[] = [
    ...place.tags.map((tag) => ({ kind: "tag" as const, value: normalize(tag), label: tag })),
    ...place.occasions.map((name) => ({ kind: "occasion" as const, value: name, label: name })),
  ];
  if (place.cuisine) {
    const value = normalize(place.cuisine);
    all.unshift({ kind: "cuisine", value, label: `cucina ${place.cuisine}` });
  }
  if (place.priceLevel) {
    all.push({ kind: "price", value: String(place.priceLevel), label: "stesso prezzo" });
  }
  return all;
}

const key = (trait: Trait) => `${trait.kind}:${trait.value}`;

/**
 * How often the guest liked what the owner recommends. Every place a guest can vote is a
 * recommended one, so the answer reveals nothing about the places the owner keeps private.
 */
export function affinity(places: GuestPlace[], votes: Votes): { agreed: number; total: number } {
  const cast = places.map((place) => votes[place.id]).filter(Boolean);
  return { agreed: cast.filter((vote) => vote === "liked").length, total: cast.length };
}

/** Places not voted yet that resemble the liked ones, best first. */
export function suggest(candidates: GuestPlace[], places: GuestPlace[], votes: Votes) {
  const liked = places.filter((place) => votes[place.id] === "liked");
  const balance = new Map<string, { sum: number; count: number }>();
  for (const place of places) {
    const vote = votes[place.id];
    if (!vote) continue;
    for (const trait of traits(place)) {
      const entry = balance.get(key(trait)) ?? { sum: 0, count: 0 };
      entry.sum += vote === "liked" ? 1 : -1;
      entry.count += 1;
      balance.set(key(trait), entry);
    }
  }
  const preference = (trait: Trait) => {
    const { sum, count } = balance.get(key(trait)) ?? { sum: 0, count: 0 };
    return (WEIGHTS[trait.kind] * sum) / (count + NEUTRAL_VOTES);
  };

  const scored: (Suggestion & { score: number })[] = [];
  for (const place of candidates) {
    if (votes[place.id]) continue;
    const own = traits(place);
    const score = own.reduce((sum, trait) => sum + preference(trait), 0);
    const closest = mostSimilar(own, liked);
    if (score > 0 && closest) scored.push({ place, score, ...closest });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.place.name.localeCompare(b.place.name))
    .map(({ place, because, shared }): Suggestion => ({ place, because, shared }));
}

function mostSimilar(own: Trait[], liked: GuestPlace[]) {
  let best: { because: GuestPlace; shared: string[]; weight: number } | null = null;
  for (const place of liked) {
    const others = new Set(traits(place).map(key));
    const common = own.filter((trait) => others.has(key(trait)));
    // The same price alone does not make two places alike.
    if (common.every((trait) => trait.kind === "price")) continue;
    const weight = common.reduce((sum, trait) => sum + WEIGHTS[trait.kind], 0);
    if (weight > (best?.weight ?? 0)) {
      best = { because: place, shared: common.map((trait) => trait.label), weight };
    }
  }
  return best && { because: best.because, shared: best.shared };
}
