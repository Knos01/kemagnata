import { expect, test, type Page } from "@playwright/test";
import { create, GUEST_PATH, logIn, manage, openPlace, openVisits } from "./helpers";

/* What happens when the owner leaves a view, or the network fails, while something is pending. */

let place = { id: "", name: "" };

test.beforeEach(async ({ page }, info) => {
  await logIn(page);
  const name = `Terzo ${info.testId.slice(-6)}-${info.project.name}`;
  const id = await create(page, "/api/owner/places", { name, lat: -35, lng: -65 });
  place = { id, name };
  await page.reload();
});

const heading = (page: Page, name: string) => page.getByRole("heading", { name });
const button = (page: Page, name: string) => page.getByRole("button", { name });

async function delay(page: Page, method: string, url: string, ms: number) {
  await page.route(url, async (route) => {
    if (route.request().method() === method) await new Promise((done) => setTimeout(done, ms));
    await route.continue().catch(() => {}); // The page may be gone by now.
  });
}

async function fillNewPlace(page: Page, name: string) {
  await manage(page, "Aggiungi posto");
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Link di Google Maps o coordinate").fill("-36, -66");
  await page.getByLabel("Link di Google Maps o coordinate").blur();
}

test("a save that ends late does not replace the form opened next", async ({ page }) => {
  await delay(page, "POST", "**/api/owner/places", 1500);
  await fillNewPlace(page, `Lento ${place.name}`);
  const saved = page.waitForResponse((response) => response.request().method() === "POST");
  await button(page, "Salva posto").click();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Annulla").click();
  await manage(page, "Aggiungi posto");
  await page.getByLabel("Nome").fill("sto scrivendo");
  await saved;
  await page.waitForTimeout(500);
  await expect(page.getByLabel("Nome")).toHaveValue("sto scrivendo");
});

test("a delete that ends late does not leave the app", async ({ page }) => {
  await delay(page, "DELETE", "**/api/owner/places/*", 1200);
  await openPlace(page, place.name);
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Solo per me").click();
  await button(page, "Elimina posto").click();
  await button(page, "Tutti i posti").click();
  await expect(page.locator(".menu").getByRole("button", { name: place.name })).toHaveCount(0);
  await page.waitForTimeout(300);
  await expect(page.locator(".menu")).toBeVisible();

  await page.goForward();
  await expect(page.locator(".menu")).toBeVisible();
});

test("a saved place shows its new text even when the refresh fails", async ({ page }) => {
  await openPlace(page, place.name);
  await button(page, "Modifica").click();
  await page.getByLabel("Recensione").fill("testo nuovo");
  await page.route("**/api/owner/places", (route) => route.abort());
  await button(page, "Salva posto").click();
  await expect(heading(page, place.name)).toBeVisible();
  await expect(page.getByText("testo nuovo")).toBeVisible();
  await expect(page.getByText(/Elenco non aggiornato/)).toBeVisible();
});

test("an unsaved visit note is not dropped without asking", async ({ page }) => {
  await openPlace(page, place.name);
  await openVisits(page);
  await page.getByLabel("Nota della visita").fill("appunto");
  page.once("dialog", (dialog) => dialog.dismiss());
  await button(page, "Modifica").click();
  await expect(page.getByLabel("Nota della visita")).toHaveValue("appunto");
  await button(page, "Aggiungi visita").click();
  await expect(button(page, "Correggi")).toBeVisible();
  await button(page, "Modifica").click();
  await expect(heading(page, "Modifica posto")).toBeVisible();
});

test("a refresh that ends after logout does not show the places again", async ({ page }) => {
  await openPlace(page, place.name);
  // The answer is ready before the logout, but reaches the page after it.
  await page.route("**/api/owner/places", async (route) => {
    const response = await route.fetch();
    await new Promise((done) => setTimeout(done, 1500));
    await route.fulfill({ response });
  });
  await openVisits(page);
  const refreshed = page.waitForResponse("**/api/owner/places");
  await button(page, "Aggiungi visita").click();
  await button(page, "Tutti i posti").click();
  await manage(page, "Esci");
  await expect(page.getByLabel("Passphrase")).toBeVisible();
  await refreshed;
  await page.waitForTimeout(500);
  await expect(page.getByLabel("Passphrase")).toBeVisible();
});

test("the list works on a device that cannot draw the map", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(GUEST_PATH);
  await expect(page.getByText("La mappa non si è caricata")).toBeVisible();
  await expect(page.locator(".no-map")).toHaveCSS("color", "rgb(255, 255, 255)"); // On the night.
  await openPlace(page, "Trattoria Immaginaria");
  await expect(heading(page, "Trattoria Immaginaria")).toBeVisible();
});

test("a missing asset is an error, not a page cached for a year", async ({ request }) => {
  const missing = await request.get("/assets/missing.js");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["cache-control"] ?? "").not.toContain("immutable");
  const link = await request.get(GUEST_PATH);
  expect(link.status()).toBe(200);
  expect(link.headers()["content-security-policy"]).toContain("default-src 'self'");
  expect(link.headers()["x-robots-tag"]).toContain("noindex");
});
