import { expect, test, type Page } from "@playwright/test";
import { GUEST_PATH, logIn, openPlace } from "./helpers";

const TURIN = "Trattoria Immaginaria";
const TOKYO = "Ramen Inventato";
const LISBON = "Tasca de Fantasia";
const TILES = "https://tiles.openfreemap.org/**";

/** Only the three invented places, so that other tests do not move the overview. */
async function showPlaces(page: Page, nearby = false) {
  await page.route(/\/api\/.*places$/, async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response }); // Before login.
    const all = (await response.json()) as { name: string; lat: number; lng: number }[];
    const places = [TURIN, TOKYO, LISBON].map((name, index) => {
      const place = all.find((candidate) => candidate.name === name)!;
      return nearby ? { ...place, lat: 45.07 + index * 0.015, lng: 7.68 + index * 0.015 } : place;
    });
    await route.fulfill({ response, json: places });
  });
}

/** Tiles that never answer. */
const stallTiles = (page: Page) => page.route(TILES, () => {});
const plate = (page: Page, name: string) => page.locator(`.plate[aria-label="${name}"]`);
const back = (page: Page) => page.getByRole("button", { name: "Tutti i posti" }).click();

function freeArea(page: Page) {
  const { width, height } = page.viewportSize()!;
  const isWide = width >= 800;
  return {
    left: isWide ? 470 : 50,
    right: width - 50,
    top: 60,
    bottom: height * (isWide ? 1 : 0.55) - (isWide ? 60 : 0),
  };
}

/** The foot of the stick, which stands on the place. */
async function foot(page: Page, name: string) {
  const box = (await plate(page, name).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height };
}

async function expectInTheMiddle(page: Page, name = TURIN) {
  const area = freeArea(page);
  await expect(async () => {
    const { x, y } = await foot(page, name);
    expect(Math.abs(x - (area.left + area.right) / 2)).toBeLessThan(25);
    expect(Math.abs(y - (area.top + area.bottom) / 2)).toBeLessThan(25);
  }).toPass({ timeout: 10_000 });
  await expect(plate(page, name)).toBeVisible();
}

async function expectAllInView(page: Page) {
  const area = freeArea(page);
  await expect(async () => {
    const feet = await Promise.all([TURIN, TOKYO, LISBON].map((name) => foot(page, name)));
    for (const { x, y } of feet) {
      expect(x).toBeGreaterThan(area.left - 25);
      expect(x).toBeLessThan(area.right + 25);
      expect(y).toBeGreaterThan(area.top - 25);
      expect(y).toBeLessThan(area.bottom + 25);
    }
    // Not from so far away that they become one dot.
    expect(Math.hypot(feet[0]!.x - feet[2]!.x, feet[0]!.y - feet[2]!.y)).toBeGreaterThan(80);
  }).toPass({ timeout: 10_000 });
}

test("the places appear and the globe turns to them while the tiles are stalled", async ({
  page,
}) => {
  await showPlaces(page);
  await stallTiles(page);
  await page.goto(GUEST_PATH);
  await expectInTheMiddle(page);
});

test("a place opened before the map is ready goes back to the overview", async ({ page }) => {
  await showPlaces(page);
  await stallTiles(page);
  await page.goto(GUEST_PATH);
  await plate(page, TURIN).waitFor({ state: "attached" });
  await openPlace(page, TOKYO);
  await expectInTheMiddle(page, TOKYO);
  await back(page);
  await expectInTheMiddle(page);
});

test("a form cancelled before the map is ready goes back to the overview", async ({ page }) => {
  await showPlaces(page);
  await stallTiles(page);
  await logIn(page);
  await plate(page, TURIN).waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Aggiungi posto" }).click();
  await page.waitForTimeout(2500); // The arrival ends meanwhile.
  await page.goBack();
  await expectInTheMiddle(page);
});

test("going back shows every nearby place, also after opening two during the arrival", async ({
  page,
}) => {
  await showPlaces(page, true);
  await page.goto(GUEST_PATH);
  await expect(plate(page, TURIN)).toBeVisible(); // The arrival flight has just started.
  await openPlace(page, TURIN);
  await back(page);
  await expectAllInView(page);

  await openPlace(page, TURIN);
  await back(page);
  await openPlace(page, TURIN); // During the flight back.
  await page.waitForTimeout(2500);
  await plate(page, LISBON).dispatchEvent("click");
  await expect(plate(page, LISBON)).toHaveClass(/selected/);
  await back(page);
  await expectAllInView(page);
});

test("a tap beside the globe does not set a position", async ({ page }) => {
  await showPlaces(page);
  await logIn(page);
  await expectInTheMiddle(page);
  await page.getByRole("button", { name: "Aggiungi posto" }).click();
  await page.waitForTimeout(800); // The camera settles.
  const { width, height } = page.viewportSize()!;
  if (width >= 800) await page.mouse.click(width - 30, height - 60);
  else await page.mouse.click(12, height * 0.48);
  await page.waitForTimeout(300);
  await expect(page.locator(".plate.draft")).toHaveCount(0);
});
