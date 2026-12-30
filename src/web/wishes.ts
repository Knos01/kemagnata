import { parseWishes } from "../shared/wishes";

export const WISHES_KEY = "kemagnata-wishes";

/** Like the votes, marks stay in this browser. Without storage they last until the page closes. */
export function readWishes(): string[] {
  try {
    return parseWishes(localStorage.getItem(WISHES_KEY));
  } catch {
    return [];
  }
}

export function writeWishes(wishes: string[]) {
  try {
    if (wishes.length > 0) localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    else localStorage.removeItem(WISHES_KEY);
  } catch {
    // Private browsing or full storage: the marks still work on this page.
  }
}
