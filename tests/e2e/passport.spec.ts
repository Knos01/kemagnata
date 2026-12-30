import { expect, test } from "@playwright/test";
import { create, GUEST_PATH, logIn, remove } from "./helpers";

test("the passport counts, narrows the list and the map, and says nothing of hidden places", async ({
  page,
}, info) => {
  await logIn(page);
  const suffix = `${info.testId.slice(-4)}-${info.project.name}`;
  const add = (name: string, cuisine: string, verdict: string) =>
    create(page, "/api/owner/places", {
      name: `${name} ${suffix}`,
      ...{ cuisine, verdict, city: `Città ${suffix}`, country: "Italia", lat: -42, lng: -71 },
    });
  const ids = [
    await add("Uno", `Caffè ${suffix}`, "recommended"),
    await add("Due", `caffe ${suffix}`, "recommended"),
    await add("Tre", `Caffè ${suffix}`, "not_convinced"),
    await add("Quattro", `segreta ${suffix}`, "to_judge"),
  ];

  const passport = page.locator(".passport");
  const items = page.locator(".menu").getByRole("listitem");
  const openPassport = () => page.getByRole("button", { name: "Passaporto" }).click();
  const reveal = async (kind: string) => {
    const more = passport.getByRole("group", { name: kind }).getByRole("button", { name: /altr/i });
    if ((await more.count()) > 0) await more.click();
  };

  await page.goto(GUEST_PATH);
  await expect(items.first()).toBeVisible();
  const total = await items.count();
  await openPassport();
  await expect(passport.getByRole("heading", { name: "Passaporto" })).toBeFocused();
  await expect(passport).toContainText(`${total} posti`);
  await reveal("Cucine");
  await expect(passport.getByText(`segreta ${suffix}`)).toHaveCount(0);

  const cuisine = passport.getByRole("button", { name: new RegExp(`caff[eè] ${suffix}`, "i") });
  await expect(cuisine).toHaveCount(1);
  await expect(cuisine).toContainText("2 posti");
  await cuisine.click();
  await expect(items).toHaveCount(2); // The list opens by itself.
  await expect(page.locator(".plate")).toHaveCount(2);

  await openPassport(); // Still pressed, and pressing again clears it.
  await expect(cuisine).toHaveAttribute("aria-pressed", "true");
  await cuisine.click();
  await expect(cuisine).toHaveAttribute("aria-pressed", "false");
  const city = passport.getByRole("button", { name: `Città ${suffix}` });
  if ((await city.count()) === 0) await reveal("Città");
  expect((await city.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await city.click();
  await expect(items).toHaveCount(2);
  await expect(page.getByText(`Altri filtri: Città ${suffix}`)).toBeVisible();
  await page.getByRole("button", { name: "Togli i filtri" }).click();
  await expect(items).toHaveCount(total);

  await page.goto("/"); // The owner is still logged in.
  await openPassport();
  await reveal("Cucine");
  await expect(cuisine).toContainText("3 posti");
  await expect(passport.getByRole("button", { name: `segreta ${suffix}` })).toContainText(
    "1 posto",
  );
  await remove(page, ids);
});

test("one place is counted in the singular", async ({ page }) => {
  let answer: object[] = [];
  await page.route("**/api/s/*/places", async (route) => {
    if (answer.length === 0) {
      const all = (await (await route.fetch()).json()) as object[];
      answer = all.slice(0, 1);
      return route.fulfill({ json: [] });
    }
    return route.fulfill({ json: answer });
  });
  await page.goto(GUEST_PATH);
  await expect(page.getByText("Non ci sono ancora posti consigliati")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Passaporto" }).click();
  await expect(page.locator(".passport")).toContainText("1 posto");
});
