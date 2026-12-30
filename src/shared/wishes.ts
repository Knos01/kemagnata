/** Ids of the places a guest wants to try. Anything else found in the storage is dropped. */
export function parseWishes(text: string | null): string[] {
  try {
    const stored: unknown = JSON.parse(text ?? "[]");
    if (!Array.isArray(stored)) return [];
    return [...new Set(stored.filter((id): id is string => typeof id === "string"))];
  } catch {
    return [];
  }
}

export const toggleWish = (wishes: string[], id: string) =>
  wishes.includes(id) ? wishes.filter((other) => other !== id) : [...wishes, id];
