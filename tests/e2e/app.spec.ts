import { expect, test, type Page } from "@playwright/test";

const GUEST_PATH = "/s/e2e-share-token-e2e-share-token-e2e";

async function logIn(page: Page) {
  await page.goto("/");
  await page.getByLabel("Passphrase").fill("e2e-passphrase-e2e-passphrase-e2e");
  await page.getByRole("button", { name: "Entra" }).click();
  await expect(page.getByRole("button", { name: "Aggiungi posto" })).toBeVisible();
}

test("a guest browses and filters recommended places only", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto(GUEST_PATH);

  const list = page.locator(".menu");
  await expect(list.getByText("Trattoria Immaginaria")).toBeVisible();
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await expect(page.locator(".plate")).toHaveCount(3);
  await expect(page.getByText("Bistrot Che Non C'è")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Aggiungi posto" })).toHaveCount(0);

  await page.getByText("Filtri").click();
  await page.getByLabel("Opzioni vegane").check();
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(page.locator(".plate")).toHaveCount(1);
  await page.getByRole("button", { name: "Togli i filtri" }).click();

  await page.getByLabel("Cerca tra i posti").fill("agnolotti");
  await list.getByRole("button", { name: /Trattoria Immaginaria/ }).click();
  await expect(page.getByRole("heading", { name: "Trattoria Immaginaria" })).toBeVisible();
  await expect(page.getByText("Visitato di recente")).toBeVisible();
  await expect(page.getByText("Le tue visite")).toHaveCount(0);
  await expect(page.getByText("tavolo vicino alla finestra")).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("a wrong link explains what to do", async ({ page }) => {
  await page.goto("/s/sbagliato");
  await expect(page.getByText("Questo link non è valido")).toBeVisible();
});

test("the owner adds a place, a visit and a photo, then deletes it", async ({ page }, info) => {
  const name = `Osteria di Prova ${info.project.name}`;
  page.on("dialog", (dialog) => dialog.accept());
  await logIn(page);
  await page.getByRole("button", { name: "Aggiungi posto" }).click();
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Link di Google Maps o coordinate").fill("41.9, 12.5");
  await page.getByLabel("Link di Google Maps o coordinate").blur();
  await expect(page.getByText("Segnata: 41.90000, 12.50000")).toBeVisible();
  await page.getByLabel("Consigliato", { exact: true }).check();
  await page.getByRole("button", { name: "Salva posto" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();

  await page.getByRole("button", { name: "Aggiungi visita" }).click();
  await expect(page.getByRole("button", { name: "Correggi" })).toHaveCount(1);
  await page.getByLabel("Aggiungi foto", { exact: true }).setInputFiles("public/icon-192.png");
  await expect(page.getByRole("img", { name: `${name}, foto 1` })).toBeVisible();

  const guest = await page.context().browser()!.newPage();
  await guest.goto(new URL(GUEST_PATH, page.url()).href);
  await guest.locator(".menu").getByRole("button", { name }).click();
  await expect(guest.getByRole("img", { name: `${name}, foto 1` })).toBeVisible();
  await expect(guest.getByText("Visitato di recente")).toBeVisible();
  await guest.close();

  await page.getByRole("button", { name: "Elimina posto" }).click();
  await expect(page.locator(".menu").getByText(name)).toHaveCount(0);
});

test("the owner picks a position by clicking the map", async ({ page }) => {
  await logIn(page);
  await page.getByRole("button", { name: "Aggiungi posto" }).click();
  const size = page.viewportSize()!;
  await page.mouse.click(size.width - 100, size.height * 0.4);
  await expect(page.getByText(/Segnata: /)).toBeVisible();
  await expect(page.locator(".plate.draft")).toBeVisible();
});
