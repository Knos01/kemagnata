import { expect, test, type Page } from "@playwright/test";
import { create, GUEST_PATH, logIn, openPlace, remove } from "./helpers";

/** Only the places with these words in their name, whatever other tests left. */
async function showOnly(page: Page, words: RegExp) {
  await page.route(/\/api\/s\/.*places$/, async (route) => {
    const response = await route.fetch();
    const places = (await response.json()) as { name: string }[];
    await route.fulfill({ response, json: places.filter(({ name }) => words.test(name)) });
  });
}

test("a guest compares tastes and gets a suggestion, and the votes never leave", async ({
  page,
}, info) => {
  await logIn(page);
  await expect(page.getByText("Abbiamo gli stessi gusti?")).toHaveCount(0);
  const suffix = `${info.testId.slice(-4)}-${info.project.name}`;
  const shared = { verdict: "recommended", cuisine: `cucina-${suffix}`, city: suffix };
  const names = ["Uno", "Due", "Tre", "Quattro"].map((name) => `${name} ${suffix}`);
  const ids: string[] = [];
  for (const name of names) {
    ids.push(await create(page, "/api/owner/places", { ...shared, name, lat: -40, lng: -70 }));
  }

  await showOnly(page, new RegExp(suffix));
  await page.goto(GUEST_PATH);
  await page.getByLabel("Cerca tra i posti").fill("Quattro"); // Filters do not narrow the questions.
  const sent: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    // The map may still be loading its own unchanging files.
    const isPageFile = url.pathname.startsWith("/assets/") && !url.search;
    if (url.origin === new URL(page.url()).origin && !isPageFile) sent.push(url.href);
  });
  const panel = page.locator(".taste");
  const taste = () => page.getByRole("button", { name: "Gusti" }).click();
  await taste();
  await panel.getByRole("button", { name: "Non lo conosco" }).click(); // Due: alphabetical order.
  await panel.getByRole("button", { name: "Mi è piaciuto", exact: true }).click();
  await panel.getByRole("button", { name: "Non mi è piaciuto" }).click();
  await expect(panel.getByText("in un altro posto")).toBeVisible();

  await page.getByRole("button", { name: "Posti", exact: true }).click();
  await page.getByLabel("Cerca tra i posti").fill("");
  await openPlace(page, names[0]!);
  const liked = page.getByRole("button", { name: "Mi è piaciuto", exact: true });
  await liked.click();
  await expect(liked).toHaveAttribute("aria-pressed", "true");
  await taste();
  await expect(panel.getByText("Andiamo d'accordo su 2 posti su 3.")).toBeVisible();
  await expect(panel.getByRole("button", { name: names[1]! })).toBeVisible();
  await expect(panel.getByText(`cucina ${shared.cuisine}`)).toBeVisible();
  expect(sent).toEqual([]);

  await page.reload();
  await taste();
  await expect(panel.getByText("Andiamo d'accordo su 2 posti su 3.")).toBeVisible();
  await panel.getByRole("button", { name: "Cancella le mie risposte" }).click();
  await expect(panel.getByText("in 3 posti")).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await remove(page, ids);
});

test("unknown places are not asked again, the focus is kept and another tab stays in step", async ({
  page,
  context,
}) => {
  await showOnly(page, /^(Ramen Inventato|Tasca de Fantasia)$/);
  await page.goto(GUEST_PATH);
  const panel = page.locator(".taste");
  await page.getByRole("button", { name: "Gusti" }).click();
  await panel.getByRole("button", { name: "Non lo conosco" }).click();
  await expect(panel.getByText("Hai mangiato da Tasca de Fantasia")).toBeFocused();
  await panel.getByRole("button", { name: "Non lo conosco" }).click();
  await expect(panel.getByRole("heading", { name: "Abbiamo gli stessi gusti?" })).toBeFocused();
  await page.getByRole("button", { name: "Posti", exact: true }).click();
  await openPlace(page, "Ramen Inventato");
  await page.getByRole("button", { name: "Gusti" }).click();
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("button", { name: "Non lo conosco" })).toHaveCount(0);

  const other = await context.newPage();
  await other.goto(GUEST_PATH);
  await openPlace(other, "Tasca de Fantasia");
  await other.getByRole("button", { name: "Mi è piaciuto", exact: true }).click();
  await expect(panel.getByText("in 2 posti")).toBeVisible();
});
