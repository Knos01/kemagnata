import type { Votes } from "../shared/taste";

const KEY = "kemagnata-votes";

/** Votes stay in this browser. Without storage they last until the page closes. */
export function readVotes(): Votes {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (typeof stored !== "object" || stored === null) return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([, vote]) => vote === "liked" || vote === "disliked"),
    ) as Votes;
  } catch {
    return {};
  }
}

export function writeVotes(votes: Votes) {
  try {
    if (Object.keys(votes).length > 0) localStorage.setItem(KEY, JSON.stringify(votes));
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing or full storage: the votes still work on this page.
  }
}
