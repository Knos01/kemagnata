import { expect, type Page } from "@playwright/test";

export const GUEST_PATH = "/s/e2e-share-token-e2e-share-token-e2e";
const PASSPHRASE = "e2e-passphrase-e2e-passphrase-e2e";

export async function submitPassphrase(page: Page) {
  await page.getByLabel("Passphrase").fill(PASSPHRASE);
  await page.getByRole("button", { name: "Entra" }).click();
}

export async function logIn(page: Page) {
  await page.goto("/");
  await submitPassphrase(page);
  await expect(page.getByRole("button", { name: "Gestisci" })).toBeVisible();
}

/** Create through the API, from inside the page so that the session cookie is used. */
export function create(page: Page, path: string, body: object): Promise<string> {
  return page.evaluate(
    async ([url, json]) => {
      const headers = { "Content-Type": "application/json" };
      const response = await fetch(url!, { method: "POST", headers, body: json! });
      return ((await response.json()) as { id: string }).id;
    },
    [path, JSON.stringify(body)],
  );
}

/** Specs that count the shared places need the others to leave none behind. */
export function remove(page: Page, placeIds: string[]): Promise<void> {
  return page.evaluate(async (ids) => {
    for (const id of ids) await fetch(`/api/owner/places/${id}`, { method: "DELETE" });
  }, placeIds);
}

export async function photoCount(page: Page, placeId: string): Promise<number> {
  return page.evaluate(async (id) => {
    const places = (await (await fetch("/api/owner/places")).json()) as {
      id: string;
      photos: unknown[];
    }[];
    return places.find((place) => place.id === id)!.photos.length;
  }, placeId);
}

export const openPlace = (page: Page, name: string) =>
  page.locator(".menu").getByRole("button", { name }).click();

/** Use one of the owner's actions. */
export async function manage(page: Page, action: string) {
  await page.getByRole("button", { name: "Gestisci" }).click();
  await page.getByRole("button", { name: action }).click();
}

/** The part of an open place that holds its visits and photos. */
export const openVisits = (page: Page) =>
  page.getByRole("button", { name: "Visite e foto" }).click();
