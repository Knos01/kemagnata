import { expect, test, type Page } from "@playwright/test";
import {
  create,
  GUEST_PATH,
  logIn,
  manage,
  openPlace,
  openVisits,
  photoCount,
  submitPassphrase,
} from "./helpers";

const PHOTO = "public/icon-192.png";
let first = { id: "", name: "" };
let second = { id: "", name: "" };

/** Two private places far from the seeded ones, with the list already showing them. */
test.beforeEach(async ({ page }, info) => {
  await logIn(page);
  const suffix = `${info.testId.slice(-6)}-${info.project.name}`;
  const add = async (label: string, lat: number, lng: number) => {
    const name = `${label} ${suffix}`;
    return { name, id: await create(page, "/api/owner/places", { name, lat, lng }) };
  };
  first = await add("Primo", -30, -60);
  second = await add("Secondo", -30.004, -60.004);
  await page.reload();
});

const heading = (page: Page, name: string) => page.getByRole("heading", { name });
const markerOf = (page: Page, name: string) => page.locator(`.plate[aria-label="${name}"]`);

test("photos stay with the place where the upload started", async ({ page }) => {
  await page.route("**/photos*", async (route) => {
    if (route.request().method() === "POST") await new Promise((done) => setTimeout(done, 400));
    await route.continue();
  });
  await openPlace(page, first.name);
  await openVisits(page);
  await page.getByLabel("Aggiungi foto", { exact: true }).setInputFiles([PHOTO, PHOTO, PHOTO]);
  await markerOf(page, second.name).dispatchEvent("click");
  await expect(heading(page, second.name)).toBeVisible();

  await expect.poll(() => photoCount(page, first.id)).toBe(3);
  expect(await photoCount(page, second.id)).toBe(0);
});

test("a visit being corrected does not follow the owner to another place", async ({ page }) => {
  await create(page, `/api/owner/places/${first.id}/visits`, { visitedOn: "2024-01-01" });
  await page.reload();
  await openPlace(page, first.name);
  await openVisits(page);
  await page.getByRole("button", { name: "Correggi" }).click();
  await expect(page.getByLabel("Data della visita")).toBeFocused();
  await markerOf(page, second.name).dispatchEvent("click");
  await expect(heading(page, second.name)).toBeVisible();
  await openVisits(page);
  await expect(page.getByRole("button", { name: "Aggiungi visita" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Salva visita" })).toHaveCount(0);
});

test("a late phone position does not move another place", async ({ page }) => {
  await page.evaluate(() => {
    navigator.geolocation.getCurrentPosition = (success) => {
      const coords = { latitude: 1, longitude: 2 } as GeolocationCoordinates;
      setTimeout(() => success({ coords } as GeolocationPosition), 1500);
    };
  });
  await manage(page, "Aggiungi posto");
  await page.getByRole("button", { name: "Usa dove sono ora" }).click();
  await page.getByRole("button", { name: "Annulla" }).click();
  await openPlace(page, first.name);
  await page.getByRole("button", { name: "Modifica" }).click();
  await page.waitForTimeout(1800);
  await expect(page.getByText("Segnata: -30.00000, -60.00000")).toBeVisible();
});

test("a double tap saves only once", async ({ page }) => {
  const name = `Doppio ${first.name}`;
  await page.route("**/api/owner/places", async (route) => {
    if (route.request().method() === "GET") await new Promise((done) => setTimeout(done, 700));
    await route.continue();
  });
  await manage(page, "Aggiungi posto");
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Link di Google Maps o coordinate").fill("-31, -61");
  await page.getByLabel("Link di Google Maps o coordinate").blur();
  const save = page.getByRole("button", { name: "Salva posto" });
  await save.click();
  await page.waitForTimeout(300);
  if (await save.isEnabled()) await save.click();
  await expect(heading(page, name)).toBeVisible();

  await openVisits(page);
  await page.getByRole("button", { name: "Aggiungi visita" }).dblclick();
  await expect(page.getByRole("button", { name: "Correggi" }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(page.getByRole("button", { name: "Correggi" })).toHaveCount(1);
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(page.locator(".menu").getByRole("button", { name })).toHaveCount(1);
});

test("a failed refresh keeps the page and what was typed", async ({ page }) => {
  await openPlace(page, first.name);
  await openVisits(page);
  await page.getByLabel("Nota della visita").fill("da non perdere");
  await page.route("**/api/**", (route) => route.abort());
  await page.getByLabel("Aggiungi foto", { exact: true }).setInputFiles(PHOTO);
  await expect(page.getByText(/Non caricate: icon-192/)).toBeVisible();
  await expect(page.getByLabel("Nota della visita")).toHaveValue("da non perdere");
});

test("an expired session asks for login over the preserved form", async ({ page }) => {
  await openPlace(page, first.name);
  await page.getByRole("button", { name: "Modifica" }).click();
  await page.getByLabel("Recensione").fill("testo lungo");
  await page.context().clearCookies();
  await page.getByRole("button", { name: "Salva posto" }).click();
  await submitPassphrase(page);
  await expect(page.getByLabel("Recensione")).toHaveValue("testo lungo");
  await expect(heading(page, "Modifica posto")).toBeFocused();
  await page.getByRole("button", { name: "Salva posto" }).click();
  await expect(heading(page, first.name)).toBeVisible();
  await expect(page.getByText("testo lungo")).toBeVisible();
});

test("the browser Back button moves inside the app", async ({ page }) => {
  await openPlace(page, first.name);
  await expect(heading(page, first.name)).toBeFocused();
  await page.getByRole("button", { name: "Modifica" }).click();
  await page.getByLabel("Recensione").fill("bozza");

  page.once("dialog", (dialog) => dialog.dismiss());
  await page.goBack();
  await expect(page.getByLabel("Recensione")).toHaveValue("bozza");

  page.once("dialog", (dialog) => dialog.accept());
  await page.goBack();
  await expect(heading(page, first.name)).toBeVisible();
  await page.goBack();
  await expect(page.locator(".menu")).toBeVisible();
});

test("the list works when the map cannot load", async ({ page }) => {
  await page.route(/PlacesMap.*\.js$/, (route) => route.abort());
  await page.goto(GUEST_PATH);
  await expect(page.getByText("La mappa non si è caricata")).toBeVisible();
  await openPlace(page, "Trattoria Immaginaria");
  await expect(heading(page, "Trattoria Immaginaria")).toBeVisible();
});
