import { expect, test, type Page } from "@playwright/test";
import { GUEST_PATH, logIn, openPlace } from "./helpers";

/** 350 metres north of Trattoria Immaginaria. */
const HERE = { latitude: 45.07345, longitude: 7.6869 };
const BY_NAME = ["Ramen Inventato", "Tasca de Fantasia", "Trattoria Immaginaria"];
const BY_DISTANCE = ["Trattoria Immaginaria", "Tasca de Fantasia", "Ramen Inventato"];

const near = (page: Page) => page.getByRole("button", { name: "Vicino a me" });
const row = (page: Page, name: string) => page.locator(".menu li").filter({ hasText: name });

/** The invented places of the seed: other tests add their own. */
async function order(page: Page) {
  const names = await page.locator(".menu .name").allTextContents();
  return names.filter((name) => BY_NAME.includes(name));
}

type Answer = { code: number } | { afterMs: number; accuracy?: number };

/** Replace the browser's answer: an error code, or a position that arrives late. */
const answerWith = (page: Page, answer: Answer) =>
  page.evaluate(
    ([reply, coords]) => {
      navigator.geolocation.getCurrentPosition = (success, failure) => {
        if ("code" in reply) failure!({ code: reply.code } as GeolocationPositionError);
        else {
          const position = {
            coords: { ...coords, accuracy: reply.accuracy ?? 10 },
          } as GeolocationPosition;
          setTimeout(() => success(position), reply.afterMs);
        }
      };
    },
    [answer, HERE] as const,
  );

test("a guest sorts the list by distance, and the position is neither sent nor stored", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(HERE);
  await page.goto(GUEST_PATH);
  await expect.poll(() => order(page)).toEqual(BY_NAME);
  const toSite: string[] = [];
  const everywhere: string[] = [];
  page.on("request", (request) => {
    everywhere.push(`${request.url()} ${request.postData() ?? ""}`);
    const url = new URL(request.url());
    // The map may still be loading its own unchanging files.
    const isPageFile = url.pathname.startsWith("/assets/") && !url.search;
    if (url.origin === new URL(page.url()).origin && !isPageFile) toSite.push(url.href);
  });

  await near(page).press("Enter");
  await expect.poll(() => order(page)).toEqual(BY_DISTANCE);
  await expect(near(page)).toHaveAttribute("aria-pressed", "true");
  await expect(near(page)).toBeFocused();
  await expect(
    row(page, "Trattoria Immaginaria").getByText("350 m", { exact: true }),
  ).toBeVisible();
  await expect(row(page, "Ramen Inventato").getByText(/^\d\.\d{3} km$/)).toBeVisible();
  await expect(page.getByText(/^Dal più vicino, in linea d'aria/)).toBeVisible();

  // The order survives a look at a place, and follows the filters.
  await openPlace(page, "Tasca de Fantasia");
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  expect(await order(page)).toEqual(BY_DISTANCE);
  await page.getByLabel("Cerca tra i posti").fill("Italia");
  await expect.poll(() => order(page)).toEqual(["Trattoria Immaginaria"]);
  await page.getByLabel("Cerca tra i posti").fill("");

  await near(page).click();
  await expect(near(page)).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => order(page)).toEqual(BY_NAME);
  await expect(page.getByText("350 m", { exact: true })).toHaveCount(0);

  expect(toSite).toEqual([]);
  expect(everywhere.filter((request) => request.includes("45.073"))).toEqual([]);
  const stored = await page.evaluate(() =>
    JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state, document.cookie]),
  );
  expect(stored).not.toContain("45.07");
});

test("each failure says what happened and keeps the normal order", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await expect(near(page)).toBeVisible();
  for (const [code, message] of [
    [1, /Non ho il permesso/],
    [2, /Posizione non disponibile/],
    [3, /La posizione non arriva/],
  ] as const) {
    await answerWith(page, { code });
    await near(page).click();
    await expect(page.getByRole("status").filter({ hasText: message })).toBeVisible();
    await expect(near(page)).toHaveAttribute("aria-pressed", "false");
    expect(await order(page)).toEqual(BY_NAME);
  }
  await page.evaluate(() => Object.defineProperty(navigator, "geolocation", { value: undefined }));
  await near(page).click();
  await expect(page.getByText(/Questo browser non sa dire dove sei/)).toBeVisible();
});

test("a late answer is ignored after pressing again or leaving the list", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await expect(near(page)).toBeVisible();
  await answerWith(page, { afterMs: 800 });
  await near(page).click();
  await expect(page.getByText(/Cerco la tua posizione/)).toBeVisible();
  await near(page).click();
  await expect(page.getByText(/Cerco la tua posizione/)).toHaveCount(0);
  await page.waitForTimeout(1000);
  expect(await order(page)).toEqual(BY_NAME);

  await near(page).click();
  await openPlace(page, "Ramen Inventato");
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(near(page)).toHaveAttribute("aria-pressed", "false");
  expect(await order(page)).toEqual(BY_NAME);
});

test("without visible places the position is not asked", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await page.getByLabel("Cerca tra i posti").fill("zzz");
  await page.evaluate(() => {
    navigator.geolocation.getCurrentPosition = () => document.body.setAttribute("data-asked", "");
  });
  await near(page).click();
  await expect(page.getByText(/Nessun posto da ordinare/)).toBeVisible();
  await expect(page.locator("body[data-asked]")).toHaveCount(0);
  await page.getByLabel("Cerca tra i posti").fill("");
  await expect(page.getByText(/Nessun posto da ordinare/)).toHaveCount(0);
});

test("the owner sorts by distance too", async ({ page }) => {
  await logIn(page);
  await answerWith(page, { afterMs: 0 });
  await near(page).click();
  await expect(page.locator(".menu li").first()).toContainText("350 m");
  await expect(page.getByText(/approssimativa/)).toHaveCount(0);
  await near(page).click();
  await answerWith(page, { afterMs: 0, accuracy: 5000 });
  await near(page).click();
  await expect(page.getByText(/La posizione è approssimativa/)).toBeVisible();
});
