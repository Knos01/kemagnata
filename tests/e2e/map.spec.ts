import { expect, test } from "@playwright/test";
import { GUEST_PATH, openPlace } from "./helpers";

test("the globe shows dishes, hides the far side and can surprise", async ({ page }) => {
  await page.goto(GUEST_PATH);
  const ramen = page.locator('.plate[aria-label="Ramen Inventato"]');
  await expect(ramen).toHaveText("🍜");
  // The world turns to Europe, so Tokyo ends on the far side and cannot be tapped by mistake.
  await expect(ramen).toHaveClass(/maplibregl-marker-covered/, { timeout: 15_000 });
  await expect(ramen).toHaveCSS("pointer-events", "none");

  await openPlace(page, "Ramen Inventato");
  await expect(ramen).not.toHaveClass(/maplibregl-marker-covered/);
  await expect(ramen).toHaveClass(/selected/);
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(ramen).toHaveClass(/maplibregl-marker-covered/, { timeout: 15_000 });

  await page.getByRole("button", { name: "Sorprendimi" }).click();
  await expect(page.getByRole("link", { name: "Apri in Google Maps" })).toBeVisible();
});
