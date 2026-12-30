const KEY = "posto";

/** The place goes after the "#": browsers do not send that part to the server. */
export const placeFragment = (id: string) => `#${new URLSearchParams({ [KEY]: id })}`;

export const linkedPlace = (fragment: string): string | null =>
  new URLSearchParams(fragment.slice(1)).get(KEY) || null;
