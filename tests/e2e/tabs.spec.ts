import { expect, test, type Page } from "@playwright/test";
import { create, GUEST_PATH, logIn, manage, openPlace, openVisits, remove } from "./helpers";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const names = (page: Page) => page.locator(".menu .name");

test("tabs are one step from the list, and Back always returns to it", async ({ page }) => {
  await page.goto("about:blank");
  await page.goto(GUEST_PATH);
  await expect(button(page, "Posti")).toHaveAttribute("aria-current", "page");
  await button(page, "Passaporto").click();
  await button(page, "Gusti").click();
  await expect(button(page, "Gusti")).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(page.locator(".menu")).toBeVisible();

  await openPlace(page, "Ramen Inventato");
  await button(page, "Passaporto").click();
  await button(page, "Posti").click();
  await expect(page.locator(".menu")).toBeVisible();
  await page.goBack(); // One list only: the next step back leaves.
  expect(page.url()).toBe("about:blank");
});

test("a tab opens from its top, also after scrolling the list", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await page.locator(".menu li").last().scrollIntoViewIfNeeded();
  await button(page, "Passaporto").click();
  await expect(page.getByRole("heading", { name: "Kemagnata" })).toBeInViewport();
  await openPlaceFromTop(page);
});

async function openPlaceFromTop(page: Page) {
  await button(page, "Posti").click();
  await openPlace(page, "Trattoria Immaginaria");
  await expect(button(page, "Tutti i posti")).toBeInViewport();
}

test("tabs ask before dropping what the owner is writing", async ({ page }) => {
  await logIn(page);
  await openPlace(page, "Trattoria Immaginaria");
  await button(page, "Modifica").click();
  await page.getByLabel("Recensione").fill("bozza");
  page.once("dialog", (dialog) => dialog.dismiss());
  await button(page, "Posti").click();
  await expect(page.getByLabel("Recensione")).toHaveValue("bozza");
  let questions = 0;
  page.on("dialog", (dialog) => {
    questions++;
    void dialog.accept();
  });
  await button(page, "Posti").click(); // Two steps back at once.
  await expect(page.locator(".menu")).toBeVisible();
  expect(questions).toBe(1);

  await openPlace(page, "Trattoria Immaginaria");
  await openVisits(page);
  await page.getByLabel("Nota della visita").fill("appunto");
  await button(page, "Recensione").click();
  await openVisits(page);
  await expect(page.getByLabel("Nota della visita")).toHaveValue("appunto");
});

test("dishes narrow the list, combine with the other filters and never lead to nothing", async ({
  page,
}) => {
  await page.goto(GUEST_PATH);
  const dishes = page.getByRole("group", { name: "Cucina" });
  await dishes.getByRole("button", { name: "ramen, 1 posto" }).click();
  await expect(names(page)).toHaveText(["Ramen Inventato"]);
  await dishes.getByRole("button", { name: "ramen, 1 posto" }).click();
  await page.getByText("Altri filtri").click();
  await page.getByLabel("Paese").selectOption("Italia");
  await expect(dishes.getByRole("button", { name: /ramen/ })).toHaveCount(0);
  await expect(dishes.getByRole("button", { name: /piemontese/ })).toBeVisible();
  await button(page, "Togli i filtri").click();
  await expect(dishes.getByRole("button", { name: /ramen/ })).toBeVisible();
});

test("the owner judges with one tap, and guests see it at once", async ({ page }, info) => {
  await logIn(page);
  const name = `Giudicato ${info.testId.slice(-4)}-${info.project.name}`;
  const body = { name, lat: -43, lng: -70, review: "testo", privateNote: "nota", tags: ["uno"] };
  const id = await create(page, "/api/owner/places", body);
  await page.reload();
  await page.getByRole("button", { name: /^Da giudicare/ }).click();
  await openPlace(page, name);
  await button(page, "Consigliato").click();
  await expect(button(page, "Consigliato")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Lo vede chi ha il link.")).toBeVisible();
  await expect(page.locator(`.plate.selected[aria-label="${name}"]`)).toHaveCount(1);
  await expect(button(page, "Condividi questo posto")).toBeVisible();

  const saved = await page.evaluate(async (wanted) => {
    const places = (await (await fetch("/api/owner/places")).json()) as { id: string }[];
    return places.find((place) => place.id === wanted);
  }, id);
  expect(saved).toMatchObject({ ...body, verdict: "recommended" });

  await page.route("**/api/owner/places/*/verdict", (route) => route.abort());
  await button(page, "Da giudicare").click();
  await expect(page.getByRole("alert").filter({ hasText: "Modifica non salvata" })).toBeVisible();
  await expect(button(page, "Consigliato")).toHaveAttribute("aria-pressed", "true");
  await page.unroute("**/api/owner/places/*/verdict");
  await page.goto(GUEST_PATH);
  await expect(page.locator(".menu").getByText(name)).toBeVisible();
  await remove(page, [id]);
});

test("nothing is wider than the screen, and the actions stay in reach", async ({ page }) => {
  await logIn(page);
  const fits = () =>
    page.evaluate(() => {
      const panel = document.querySelector("#panel")!;
      return panel.scrollWidth <= panel.clientWidth && document.body.scrollWidth <= innerWidth;
    });
  expect(await fits()).toBe(true);
  await button(page, "Passaporto").click();
  expect(await fits()).toBe(true);
  await button(page, "Posti").click();
  await openPlace(page, "Trattoria Immaginaria");
  expect(await fits()).toBe(true);
  const actions = (await page.locator(".place-actions").boundingBox())!;
  const tabs = (await page.locator(".tab-bar").boundingBox())!;
  expect(actions.y + actions.height).toBeLessThanOrEqual(tabs.y + 1);
  await openVisits(page); // Longer than the screen: the actions rest on the tabs, with no gap.
  await expect(async () => {
    const resting = (await page.locator(".place-actions").boundingBox())!;
    expect(Math.abs(resting.y + resting.height - tabs.y)).toBeLessThan(4);
  }).toPass({ timeout: 3000 });
  await manage(page, "Aggiungi posto");
  expect(await fits()).toBe(true);
});

test("a verdict keeps texts written elsewhere, and the form waits for it", async ({
  page,
}, info) => {
  await logIn(page);
  const name = `Altrove ${info.testId.slice(-4)}-${info.project.name}`;
  const body = { name, lat: -43, lng: -71, verdict: "recommended", review: "vecchio" };
  const id = await create(page, "/api/owner/places", body);
  await page.reload();
  await openPlace(page, name);
  await page.evaluate(
    async ([url, json]) => {
      const headers = { "Content-Type": "application/json" };
      await fetch(url!, { method: "PUT", headers, body: json! });
    },
    [`/api/owner/places/${id}`, JSON.stringify({ ...body, review: "nuovo" })],
  );

  let answer = () => {};
  const isAnswered = new Promise<void>((done) => (answer = done));
  await page.route("**/api/owner/places/*/verdict", async (route) => {
    await isAnswered;
    await route.continue();
  });
  await button(page, "Non mi ha convinto").click();
  await button(page, "Tutti i posti").click(); // Closing the place does not lift the wait.
  await openPlace(page, name);
  await expect(button(page, "Modifica")).toHaveAttribute("aria-disabled", "true");
  await button(page, "Modifica").dispatchEvent("click");
  await expect(page.getByLabel("Recensione")).toHaveCount(0);
  answer();
  await expect(button(page, "Modifica")).toHaveAttribute("aria-disabled", "false");
  await expect(page.getByText("nuovo", { exact: true })).toBeVisible();
  await button(page, "Modifica").click();
  await expect(page.getByLabel("Recensione")).toHaveValue("nuovo");
  await expect(page.getByLabel("Non mi ha convinto")).toBeChecked();
  await remove(page, [id]);
});

test("staying after a long jump back still leaves the list one tap away", async ({ page }) => {
  await page.goto("about:blank");
  await logIn(page);
  await openPlace(page, "Trattoria Immaginaria");
  await button(page, "Modifica").click();
  await page.getByLabel("Recensione").fill("bozza");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.evaluate(() => history.go(-2));
  await expect.poll(() => page.evaluate(() => history.state.depth)).toBe(1);
  await expect(page.getByLabel("Recensione")).toHaveValue("bozza");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Posti").click();
  await expect(page.locator(".menu")).toBeVisible();
});
