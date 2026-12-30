import { expect, test, type Page } from "@playwright/test";
import { GUEST_PATH, logIn, openPlace } from "./helpers";

const row = (page: Page, name: string) => page.locator(".menu li").filter({ hasText: name });
const flag = (page: Page, name: string) =>
  row(page, name).getByRole("button", { name: "Voglio andarci", exact: true });
const onlyWished = (page: Page) => page.getByRole("button", { name: /^Solo dove voglio andare/ });
const plate = (page: Page, name: string) => page.locator(`.plate[aria-label="${name}"]`);

test("a guest marks places, sees only those, and nothing is sent", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await expect(onlyWished(page)).toHaveText("Solo dove voglio andare (0)");
  const sent: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    // The map may still be loading its own unchanging files.
    const isPageFile = url.pathname.startsWith("/assets/") && !url.search;
    if (url.origin === new URL(page.url()).origin && !isPageFile) sent.push(url.href);
  });

  await flag(page, "Ramen Inventato").press("Space");
  await expect(flag(page, "Ramen Inventato")).toHaveAttribute("aria-pressed", "true");
  await expect(flag(page, "Ramen Inventato")).toBeFocused();
  await expect(flag(page, "Ramen Inventato")).toHaveAccessibleDescription("Ramen Inventato");
  const box = (await flag(page, "Ramen Inventato").boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);

  await openPlace(page, "Tasca de Fantasia");
  await page.getByRole("button", { name: "Voglio andarci" }).click();
  await expect(page.getByRole("button", { name: "Voglio andarci" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText(/Il segno resta su questo dispositivo/)).toBeVisible();
  await page.getByRole("button", { name: "Tutti i posti" }).click();

  await expect(onlyWished(page)).toHaveText("Solo dove voglio andare (2)");
  await onlyWished(page).click();
  await expect(page.locator(".menu li")).toHaveCount(2);
  await expect(page.locator(".plate")).toHaveCount(2);
  await expect(plate(page, "Trattoria Immaginaria")).toHaveCount(0);
  await expect(page.getByText(/I segni restano su questo dispositivo/)).toBeVisible();
  expect(sent).toEqual([]);

  await page.reload();
  await expect(onlyWished(page)).toHaveText("Solo dove voglio andare (2)");
  await expect(flag(page, "Ramen Inventato")).toHaveAttribute("aria-pressed", "true");
  await expect(flag(page, "Trattoria Immaginaria")).toHaveAttribute("aria-pressed", "false");
});

test("removing marks from the narrowed list keeps the focus in place", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await flag(page, "Ramen Inventato").click();
  await flag(page, "Tasca de Fantasia").click();
  await onlyWished(page).click();
  await flag(page, "Ramen Inventato").press("Enter");
  await expect(row(page, "Ramen Inventato")).toHaveCount(0);
  await expect(flag(page, "Tasca de Fantasia")).toBeFocused();
  await flag(page, "Tasca de Fantasia").press("Enter");
  const empty = page.getByText(/Non hai segnato nessun posto/);
  await expect(empty).toBeFocused();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await onlyWished(page).click();
  await expect(row(page, "Trattoria Immaginaria")).toBeVisible();

  // The last one that also passes the search, while another mark remains.
  await flag(page, "Ramen Inventato").click();
  await flag(page, "Tasca de Fantasia").click();
  await onlyWished(page).click();
  await page.getByLabel("Cerca tra i posti").fill("tasca");
  await flag(page, "Tasca de Fantasia").press("Enter");
  await expect(page.getByText(/Nessun posto corrisponde/)).toBeFocused();
  await page.getByLabel("Cerca tra i posti").fill("");
  await flag(page, "Ramen Inventato").press("Enter");
  await onlyWished(page).click();

  // Removed from the detail: the row to return to is gone.
  await flag(page, "Ramen Inventato").click();
  await onlyWished(page).click();
  await openPlace(page, "Ramen Inventato");
  await page.getByRole("button", { name: "Voglio andarci" }).click();
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(onlyWished(page)).toBeFocused();
});

test("another tab stays in step, and places no longer shared are ignored", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("kemagnata-wishes")) {
      localStorage.setItem("kemagnata-wishes", '["demo-4","sparito"]');
    }
  });
  await page.goto(GUEST_PATH);
  await expect(onlyWished(page)).toHaveText("Solo dove voglio andare (0)");
  const other = await context.newPage();
  await other.goto(GUEST_PATH);
  await flag(other, "Ramen Inventato").click();
  await expect(flag(page, "Ramen Inventato")).toHaveAttribute("aria-pressed", "true");
  await expect(onlyWished(page)).toHaveText("Solo dove voglio andare (1)");
  await flag(page, "Ramen Inventato").click();
  await expect(flag(other, "Ramen Inventato")).toHaveAttribute("aria-pressed", "false");
});

test("the marks work without storage until the page closes", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
  });
  await page.goto(GUEST_PATH);
  await flag(page, "Ramen Inventato").click();
  await onlyWished(page).click();
  await expect(page.locator(".menu li")).toHaveCount(1);
});

test("the owner does not see the marks", async ({ page }) => {
  await logIn(page);
  await expect(row(page, "Ramen Inventato")).toBeVisible();
  await expect(onlyWished(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Voglio andarci" })).toHaveCount(0);
  await openPlace(page, "Ramen Inventato");
  await expect(page.getByRole("heading", { name: "Ramen Inventato" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Voglio andarci" })).toHaveCount(0);
});

test("the dishes count the marked places while only those are shown", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await flag(page, "Ramen Inventato").click();
  await flag(page, "Tasca de Fantasia").click();
  await onlyWished(page).click();
  const dishes = page.getByRole("group", { name: "Cucina" });
  await expect(dishes.getByRole("button")).toHaveCount(2);
  await dishes.getByRole("button", { name: "ramen, 1 posto" }).click();
  await expect(page.locator(".menu li")).toHaveCount(1);
});
