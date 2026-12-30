import { expect, test, type Page } from "@playwright/test";
import { GUEST_PATH, openPlace } from "./helpers";

const plate = (page: Page, name: string) => page.locator(`.plate[aria-label="${name}"]`);
const nameOf = (page: Page, name: string) => plate(page, name).locator(".plate-name");

/** Invented places instead of the seeded ones: the same city, `spread` degrees apart. */
async function showPlaces(page: Page, names: string[], spread: number) {
  await page.route(/\/api\/.*places$/, async (route) => {
    const response = await route.fetch();
    const [example] = (await response.json()) as object[];
    const places = names.map((name, index) => ({
      ...example,
      id: `invented-${index}`,
      name,
      lat: 45.07 + Math.floor(index / 4) * spread,
      lng: 7.68 + (index % 4) * spread,
    }));
    await route.fulfill({ response, json: places });
  });
}

/** Boxes of the names a reader can see now, once the camera and the fading have stopped. */
async function visibleNames(page: Page) {
  await page.waitForTimeout(2500);
  const boxes = [];
  for (const name of await page.locator(".plate-name").all()) {
    if (await name.isVisible()) boxes.push((await name.boundingBox())!);
  }
  return boxes;
}

test("every place shows its name above its dish, read only once", async ({ page }) => {
  await showPlaces(page, ["Osteria Finta", "Bar <b>Inventato</b>"], 0.05);
  await page.goto(GUEST_PATH);
  for (const name of ["Osteria Finta", "Bar <b>Inventato</b>"]) {
    await expect(nameOf(page, name)).toBeVisible({ timeout: 10_000 });
    await expect(nameOf(page, name)).toHaveText(name); // The markup is shown, not obeyed.
    await expect(page.locator(".map").getByRole("button", { name, exact: true })).toHaveCount(1);
  }
  await page.waitForTimeout(2000); // The camera settles.
  const dish = (await plate(page, "Osteria Finta").locator(".dish-top").boundingBox())!;
  const name = (await nameOf(page, "Osteria Finta").boundingBox())!;
  expect(name.y + name.height).toBeLessThanOrEqual(dish.y + 1);
  expect(Math.abs(name.x + name.width / 2 - (dish.x + dish.width / 2))).toBeLessThan(2);

  await nameOf(page, "Osteria Finta").click();
  await expect(page.getByRole("heading", { name: "Osteria Finta" })).toBeVisible();
});

test("crowded names do not overlap, and the one in use is always shown", async ({ page }) => {
  const long = "Antica Trattoria Immaginaria del Lunghissimo Nome che non Finisce Mai";
  const names = [...Array.from({ length: 11 }, (_, index) => `Locanda Inventata ${index}`), long];
  await showPlaces(page, names, 0.0002);
  await page.goto(GUEST_PATH);
  await expect(page.locator(".plate-name:visible").first()).toBeVisible({ timeout: 10_000 });

  const boxes = await visibleNames(page);
  expect(boxes.length).toBeGreaterThan(0);
  expect(boxes.length).toBeLessThan(names.length);
  for (const [index, a] of boxes.entries()) {
    expect(a.width).toBeLessThan(200);
    for (const b of boxes.slice(index + 1)) {
      const isApart =
        a.x + a.width <= b.x ||
        b.x + b.width <= a.x ||
        a.y + a.height <= b.y ||
        b.y + b.height <= a.y;
      expect(isApart).toBe(true);
    }
  }

  let hidden = "";
  for (const name of names) if (!(await nameOf(page, name).isVisible())) hidden = name;
  await plate(page, hidden).focus();
  await page.keyboard.press("Shift+Tab"); // Focus counts as visible only from the keyboard.
  await page.keyboard.press("Tab");
  await expect(plate(page, hidden)).toBeFocused();
  await expect(nameOf(page, hidden)).toBeVisible();

  await openPlace(page, long);
  await expect(nameOf(page, long)).toBeVisible();
  await page.waitForTimeout(2500);
  const box = (await nameOf(page, long).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("filtering keeps the plates that stay instead of serving them again", async ({ page }) => {
  await showPlaces(page, ["Osteria Finta", "Bar Inventato"], 0.05);
  await page.goto(GUEST_PATH);
  const osteria = plate(page, "Osteria Finta");
  await osteria.evaluate((element) => element.setAttribute("data-same", ""));
  const search = page.getByLabel("Cerca tra i posti");
  await search.fill("osteria finta");
  await expect(page.locator(".plate")).toHaveCount(1);
  await expect(osteria).toHaveAttribute("data-same", "");
  await search.fill("");
  await expect(page.locator(".plate")).toHaveCount(2);
  await expect(osteria).toHaveAttribute("data-same", "");
});

test("the globe shows dishes, hides the far side and can surprise", async ({ page }) => {
  await page.goto(GUEST_PATH);
  const ramen = plate(page, "Ramen Inventato");
  await expect(ramen.locator(".dish-top")).toHaveText("🍜");
  // The world turns to Europe, so Tokyo ends on the far side and cannot be tapped by mistake.
  const covered = page.locator(".maplibregl-marker-covered").filter({ has: ramen });
  await expect(covered).toHaveCount(1, { timeout: 15_000 });
  await expect(ramen).toBeHidden();
  await expect(ramen).toHaveCSS("pointer-events", "none");
  await expect(nameOf(page, "Ramen Inventato")).toBeHidden();

  await openPlace(page, "Ramen Inventato");
  await expect(covered).toHaveCount(0);
  await expect(ramen).toHaveClass(/selected/);
  const link = await page.getByRole("link", { name: "Portami qui" }).getAttribute("href");
  expect(new URL(link!).searchParams.get("query")).toMatch(/^Ramen Inventato, /);
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(covered).toHaveCount(1, { timeout: 15_000 });

  await page.getByRole("button", { name: "Sorprendimi" }).click();
  await expect(page.getByRole("link", { name: "Portami qui" })).toBeVisible();
});

test("the streets of a place are asked for before the flight, not at its end", async ({ page }) => {
  await page.goto(GUEST_PATH);
  await expect(page.locator('.plate[aria-label="Trattoria Immaginaria"]')).toBeVisible();
  await page.waitForTimeout(2000); // The arrival, so that the tiles are known.
  const streets = page.waitForRequest(/\/14\/8541\/\d+\.pbf$/, { timeout: 5000 });
  // The order, not the time: a slow computer must not matter. The map writes "--flight" on its
  // element when it takes off, and asks for its own tiles from a worker, not from the page.
  const wasFlying = await page.evaluate(async () => {
    const map = document.querySelector<HTMLElement>('[style*="--flight"]')!;
    map.style.removeProperty("--flight");
    const asked: boolean[] = [];
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (/\/14\/8541\/\d+\.pbf$/.test(String(input))) {
        asked.push(map.style.getPropertyValue("--flight") !== "");
      }
      return original(input, init);
    };
    const row = [...document.querySelectorAll<HTMLElement>(".menu button")];
    row.find((button) => button.textContent!.includes("Trattoria Immaginaria"))!.click();
    while (map.style.getPropertyValue("--flight") === "") {
      await new Promise((done) => requestAnimationFrame(done));
    }
    return asked;
  });
  expect(wasFlying.length).toBeGreaterThan(0);
  expect(wasFlying).not.toContain(true);
  await streets;
});

test("names reach the edge of a large sharp screen", async ({ browser }, info) => {
  test.skip(info.project.name === "phone", "A screen of its own, the same for both projects.");
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1000 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
    baseURL: info.project.use.baseURL!,
  });
  await page.route("https://tiles.openfreemap.org/**", () => {}); // The names need no streets.
  await showPlaces(page, ["Osteria Finta", "Bar Inventato"], 0.05);
  await page.goto(GUEST_PATH);
  await expect
    .poll(async () => (await plate(page, "Bar Inventato").boundingBox())?.x, { timeout: 15_000 })
    .toBeGreaterThan(2100);
  await expect(nameOf(page, "Bar Inventato")).toBeVisible();
  await page.close();
});
