import { expect, test, type Page } from "@playwright/test";
import {
  create,
  GUEST_PATH,
  logIn,
  openPlace,
  openVisits,
  remove,
  submitPassphrase,
} from "./helpers";

const NOT_FOUND = "Il posto di questo link non è nell'elenco.";
const heading = (page: Page, name: string) => page.getByRole("heading", { name });
const share = (page: Page) => page.getByRole("button", { name: "Condividi questo posto" });
const list = (page: Page) => page.locator(".menu");
const linkTo = (id: string) => `${GUEST_PATH}#posto=${id}`;

/** Record what the page shares, on a device with or without a share menu. */
async function device(page: Page, menu: "none" | "works" | "cancelled" | "broken") {
  await page.addInitScript((kind) => {
    const log = { shared: [] as ShareData[], copied: [] as string[] };
    Object.assign(window, { log });
    const failures: Record<string, string> = {
      cancelled: "AbortError",
      broken: "NotAllowedError",
    };
    const value = async (data: ShareData) => {
      if (failures[kind]) throw new DOMException("", failures[kind]);
      log.shared.push(data);
    };
    Object.defineProperty(navigator, "share", { value: kind === "none" ? undefined : value });
    navigator.clipboard.writeText = async (text) => {
      log.copied.push(text);
    };
  }, menu);
}
const log = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { log: { shared: ShareData[]; copied: string[] } }).log,
  );

test("a guest copies a link that opens the place, survives reload and leads back to the list", async ({
  page,
}) => {
  await device(page, "none");
  const requested: string[] = [];
  page.on("request", (request) => requested.push(request.url()));
  await page.goto(GUEST_PATH);
  await openPlace(page, "Ramen Inventato");
  await share(page).click();
  await expect(page.getByText("Link copiato.")).toBeVisible();
  const [link] = (await log(page)).copied;
  expect(link).toBe(new URL(linkTo("demo-2"), page.url()).href);

  await page.goto("about:blank");
  await page.goto(link!);
  await expect(heading(page, "Ramen Inventato")).toBeFocused();
  await expect(page.locator('.plate.selected[aria-label="Ramen Inventato"]')).toHaveCount(1);
  for (let times = 0; times < 2; times++) {
    await page.reload();
    await expect(heading(page, "Ramen Inventato")).toBeVisible();
  }
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(list(page)).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
  await page.goForward();
  await expect(heading(page, "Ramen Inventato")).toBeVisible();
  await page.goBack();
  await expect(list(page)).toBeVisible();
  await page.goBack(); // One list only: the next step back leaves.
  expect(page.url()).toBe("about:blank");
  expect(requested.filter((url) => url.includes("posto"))).toEqual([]);
});

test("another link pasted over an open place replaces it, and the list is one step back", async ({
  page,
}) => {
  await page.goto(linkTo("demo-1"));
  await expect(heading(page, "Trattoria Immaginaria")).toBeVisible();
  await page.evaluate(() => (location.hash = "posto=demo-3"));
  await expect(heading(page, "Tasca de Fantasia")).toBeVisible();
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(list(page)).toBeVisible();

  await page.getByLabel("Cerca tra i posti").fill("ramen");
  await page.evaluate(() => (location.hash = "posto=demo-1"));
  await expect(page.locator('.plate.selected[aria-label="Trattoria Immaginaria"]')).toHaveCount(1);

  // Moving on inside the app leaves the link behind.
  await page.locator('.plate[aria-label="Tasca de Fantasia"]').dispatchEvent("click");
  await expect(heading(page, "Tasca de Fantasia")).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
});

test("hidden, deleted and unknown places get the same answer", async ({ page }) => {
  await logIn(page);
  const body = { name: "Osteria Sparita", verdict: "recommended", lat: -44, lng: -72 };
  const deleted = await create(page, "/api/owner/places", body);
  await remove(page, [deleted]);

  const seen = new Set<string>();
  for (const id of ["demo-4", deleted, "mai-esistito", "%E0%A4%A", '"]<b>']) {
    await page.goto("about:blank");
    await page.goto(linkTo(id));
    await expect(page.getByText(NOT_FOUND)).toBeVisible();
    await expect(list(page)).toBeVisible();
    seen.add(await page.locator("#panel").innerText());
    expect(new URL(page.url()).hash).toBe("");
  }
  expect(seen.size).toBe(1);
  await openPlace(page, "Ramen Inventato");
  await expect(page.getByText(NOT_FOUND)).toHaveCount(0);
});

test("a link still opens its place after a first failed load", async ({ page }) => {
  await page.route("**/api/s/*/places", (route) => route.abort());
  await page.goto(linkTo("demo-3"));
  await expect(page.getByRole("button", { name: "Riprova" })).toBeVisible();
  await page.unroute("**/api/s/*/places");
  await page.getByRole("button", { name: "Riprova" }).click();
  await expect(heading(page, "Tasca de Fantasia")).toBeVisible();
});

test("the owner shares the guest link, for recommended places only", async ({ page }) => {
  await device(page, "works");
  await logIn(page);
  await openPlace(page, "Bistrot Che Non C'è");
  await expect(heading(page, "Bistrot Che Non C'è")).toBeVisible();
  await expect(share(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Tutti i posti" }).click();

  await openPlace(page, "Trattoria Immaginaria");
  await openVisits(page);
  await page.getByLabel("Nota della visita").fill("appunto");
  await share(page).click();
  const url = new URL(linkTo("demo-1"), page.url()).href;
  await expect
    .poll(async () => (await log(page)).shared)
    .toEqual([{ title: "Trattoria Immaginaria", url }]);
  await expect(page.getByLabel("Nota della visita")).toHaveValue("appunto");
  await expect(page.getByText("e2e-share-token")).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("");
});

test("an expired session asks the owner to log in, then sharing works", async ({ page }) => {
  await device(page, "none");
  await logIn(page);
  await openPlace(page, "Trattoria Immaginaria");
  await page.context().clearCookies();
  await share(page).click();
  await submitPassphrase(page);
  await expect(heading(page, "Trattoria Immaginaria")).toBeFocused();
  await expect(page.getByText("La sessione era scaduta")).toBeVisible();
  await share(page).click();
  await expect(page.getByText("Link copiato.")).toBeVisible();
  expect((await log(page)).copied[0]).toContain(linkTo("demo-1"));
});

test("closing the share menu is not an error, and a refused menu copies instead", async ({
  page,
  context,
}) => {
  await device(page, "cancelled");
  await page.goto(linkTo("demo-1"));
  await share(page).click();
  await page.waitForTimeout(300);
  expect((await log(page)).copied).toEqual([]);
  await expect(page.getByText(/Link (non )?copiato/)).toHaveCount(0);

  const other = await context.newPage();
  await device(other, "broken");
  await other.goto(linkTo("demo-1"));
  await share(other).click();
  await expect(other.getByText("Link copiato.")).toBeVisible();
});
