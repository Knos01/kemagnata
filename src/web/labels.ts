import type { Verdict } from "../shared/place";

export const VERDICT_LABELS: Record<Verdict, string> = {
  recommended: "Consigliato",
  not_convinced: "Non mi ha convinto",
  to_judge: "Da giudicare",
};

export const OCCASIONS = [
  "cena in due",
  "amici",
  "famiglia",
  "veloce",
  "lavoro",
  "occasione speciale",
];

export const price = (level: number) => "€".repeat(level);

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("it-IT", { dateStyle: "long" });

export const cityAndCountry = (place: { city: string; country: string }) =>
  [place.city, place.country].filter(Boolean).join(", ");
