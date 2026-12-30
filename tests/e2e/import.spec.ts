import { expect, test, type Page } from "@playwright/test";
import { collection, review, zip } from "../google-export";
import { create, logIn, manage, remove } from "./helpers";

const choose = (page: Page, buffer: Buffer, name = "takeout.zip") =>
  page.getByLabel("File di Google").setInputFiles({ name, mimeType: "application/zip", buffer });

test("the owner imports chosen reviews once, without duplicates", async ({ page }, info) => {
  await logIn(page);
  const suffix = `${info.testId.slice(-4)}-${info.project.name}`;
  const far = { coordinates: [-71, -42] };
  const existing = await create(page, "/api/owner/places", {
    ...{ name: `Osteria Scritta ${suffix}`, lat: -42, lng: -71 },
  });
  const file = zip({
    "Takeout/Maps/Recensioni.json": collection(
      review(`Trattoria Uno ${suffix}`, far),
      review(`Trattoria Due ${suffix}`, far),
      review(`Studio ${suffix}`, { ...far, questions: [] }),
      review(`Osteria Scritta ${suffix}`, far),
      review("Senza punto", { coordinates: [0, 0] }),
    ),
  });

  await page.reload(); // The list now holds the place written by hand.
  await manage(page, "Importa da Google");
  await choose(page, Buffer.from("ciao"), "altro.json");
  await expect(page.getByRole("alert")).toContainText("non ci sono recensioni");
  await choose(page, file);
  await expect(page.getByText("Trovati 4 posti.")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: `Trattoria Uno ${suffix}` })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: `Studio ${suffix}` })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: `Osteria Scritta ${suffix}` })).not.toBeChecked();
  await expect(page.getByText("da aggiungere a mano: Senza punto.")).toBeVisible();

  await page.getByLabel(`Giudizio di Trattoria Uno ${suffix}`).selectOption("Consigliato");
  await page.getByRole("button", { name: "Aggiungi 2 posti" }).click();
  await expect(page.getByText("Importati: 2 posti.")).toBeVisible();
  const row = page.locator(".menu").getByRole("listitem");
  await expect(row.filter({ hasText: `Trattoria Uno ${suffix}` })).not.toContainText(
    "Da giudicare",
  );
  await expect(row.filter({ hasText: `Trattoria Due ${suffix}` })).toContainText("Da giudicare");

  await manage(page, "Importa da Google");
  await choose(page, file);
  await expect(page.getByText("Già importati: 2.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Aggiungi 0 posti" })).toBeDisabled();
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(page.locator(".menu")).toBeVisible();

  const imported = await page.evaluate(async (ending) => {
    const places = (await (await fetch("/api/owner/places")).json()) as {
      id: string;
      name: string;
    }[];
    return places.filter(({ name }) => name.endsWith(ending)).map(({ id }) => id);
  }, suffix);
  expect(imported).toHaveLength(3);
  await remove(page, [...new Set([existing, ...imported])]);
});

test("a failed import keeps the choices and can be repeated", async ({ page }, info) => {
  await logIn(page);
  await page.route("**/api/owner/import", (route) => route.abort(), { times: 1 });
  await manage(page, "Importa da Google");
  const name = `Trattoria Riprova ${info.project.name}`;
  await choose(page, Buffer.from(collection(review(name))), "reviews.json");
  await page.getByRole("button", { name: "Aggiungi 1 posto" }).click();
  await expect(page.getByRole("alert")).toContainText("Importazione non finita");
  await page.getByRole("button", { name: "Aggiungi 1 posto" }).click();
  await expect(page.getByText("Importati: 1 posto.")).toBeVisible();
  const ids = await page.evaluate(async (wanted) => {
    const places = (await (await fetch("/api/owner/places")).json()) as {
      id: string;
      name: string;
    }[];
    return places.filter((place) => place.name === wanted).map(({ id }) => id);
  }, name);
  await remove(page, ids);
});

const idsOf = (page: Page, prefix: string) =>
  page.evaluate(async (start) => {
    const places = (await (await fetch("/api/owner/places")).json()) as {
      id: string;
      name: string;
    }[];
    return places.filter(({ name }) => name.startsWith(start)).map(({ id }) => id);
  }, prefix);

test("an import interrupted halfway shows what was added and counts everything", async ({
  page,
}, info) => {
  await logIn(page);
  const prefix = `Mensa ${info.testId.slice(-4)}-${info.project.name}`;
  const reviews = Array.from({ length: 42 }, (_, index) => review(`${prefix} ${index}`));
  let requests = 0;
  await page.route("**/api/owner/import", async (route) => {
    requests++;
    if (requests === 2) return route.abort();
    if (requests === 3) await route.fetch(); // Saved, but the answer is lost.
    return requests === 3 ? route.abort() : route.continue();
  });
  await manage(page, "Importa da Google");
  await choose(page, Buffer.from(collection(...reviews)), "reviews.json");
  await page.getByRole("button", { name: "Aggiungi 42 posti" }).click();
  await expect(page.getByRole("alert")).toContainText("Importazione non finita");
  await expect(page.getByText("Già importati: 40.")).toBeVisible();
  await page.getByRole("button", { name: "Aggiungi 2 posti" }).click();
  await expect(page.getByText("Importati: 42 posti.")).toBeVisible();
  await remove(page, await idsOf(page, prefix));
});

test("choices made for the import are not dropped without asking", async ({ page }) => {
  await logIn(page);
  await manage(page, "Importa da Google");
  await choose(page, Buffer.from(collection(review("Mensa Scelta"))), "reviews.json");
  const box = page.getByRole("checkbox", { name: "Mensa Scelta" });
  await box.uncheck();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator('.plate[aria-label="Trattoria Immaginaria"]').dispatchEvent("click");
  await expect(box).not.toBeChecked();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Tutti i posti" }).click();
  await expect(page.locator(".menu")).toBeVisible();
});
