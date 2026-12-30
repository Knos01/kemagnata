import { env } from "cloudflare:workers";
import { beforeEach, expect, test } from "vitest";
import app from "../../src/worker/index";
import type { GuestPlace, OwnerPlace } from "../../src/shared/place";
import { addDays, todayInRome } from "../../src/shared/recency";
import { CLEAN_JPEG, JPEG_WITH_METADATA } from "../fixtures";

const ORIGIN = "https://kemagnata.test";
const GUEST = `/api/s/${env.SHARE_TOKEN}`;
let cookie = "";

function call(method: string, path: string, body?: unknown, headers: HeadersInit = {}) {
  const isBytes = body instanceof Uint8Array;
  const init: RequestInit = {
    method,
    headers: {
      Origin: ORIGIN,
      Cookie: cookie,
      ...(body !== undefined && {
        "Content-Type": isBytes ? "image/jpeg" : "application/json",
      }),
      ...headers,
    },
  };
  if (body !== undefined) init.body = isBytes ? body : JSON.stringify(body);
  return app.request(ORIGIN + path, init, env);
}

async function create(path: string, body: unknown): Promise<string> {
  const response = await call("POST", path, body);
  expect(response.status).toBe(201);
  return (await response.json<{ id: string }>()).id;
}
const createPlace = (fields: object = {}) =>
  create("/api/owner/places", { name: "Da Finto", lat: 45, lng: 9, ...fields });
const guestPlaces = async () => (await call("GET", `${GUEST}/places`)).json<GuestPlace[]>();
const ownerPlaces = async () => (await call("GET", "/api/owner/places")).json<OwnerPlace[]>();

beforeEach(async () => {
  await env.DB.batch(["photos", "visits", "places"].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
  cookie = "";
  const response = await call("POST", "/api/login", { passphrase: env.OWNER_PASSPHRASE });
  expect(response.status).toBe(204);
  cookie = response.headers.get("Set-Cookie")!.split(";")[0]!;
});

test("a guest receives only recommended places and only the public fields", async () => {
  await createPlace({ name: "Deludente", verdict: "not_convinced" });
  await createPlace({ name: "Da valutare" });
  const id = await createPlace({
    name: "Ottimo",
    verdict: "recommended",
    review: "Buonissimo",
    privateNote: "NOTA-PRIVATA",
  });
  const date = addDays(todayInRome(), -10);
  const visitId = await create(`/api/owner/places/${id}/visits`, {
    visitedOn: date,
    note: "NOTA-VISITA",
  });
  const photoId = await create(
    `/api/owner/places/${id}/photos?visit=${visitId}`,
    JPEG_WITH_METADATA,
  );

  const response = await call("GET", `${GUEST}/places`, undefined, { Cookie: "" });
  const text = await response.text();

  // Exact equality: adding any field to the public contract must be a deliberate change here.
  expect(JSON.parse(text)).toEqual([
    {
      id,
      name: "Ottimo",
      lat: 45,
      lng: 9,
      city: "",
      country: "",
      cuisine: "",
      priceLevel: null,
      vegetarianOptions: false,
      veganOptions: false,
      occasions: [],
      tags: [],
      review: "Buonissimo",
      visitedRecently: true,
      photos: [{ id: photoId }],
    },
  ]);
  for (const secret of ["NOTA-", date, visitId, "Deludente", "Da valutare"]) {
    expect(text).not.toContain(secret);
  }
});

test("a visit older than six months is not shown as recent", async () => {
  const id = await createPlace({ verdict: "recommended" });
  await create(`/api/owner/places/${id}/visits`, { visitedOn: "2020-01-01" });
  expect((await guestPlaces())[0]!.visitedRecently).toBe(false);
});

test("photos are stored without metadata and served without dates", async () => {
  const id = await createPlace({ verdict: "recommended" });
  const photoId = await create(`/api/owner/places/${id}/photos`, JPEG_WITH_METADATA);

  const response = await call("GET", `${GUEST}/photos/${photoId}`);
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(CLEAN_JPEG);
  for (const header of ["Last-Modified", "ETag", "Date"]) {
    expect(response.headers.has(header)).toBe(false);
  }
});

test("a photo stops being public when its place is no longer recommended", async () => {
  const id = await createPlace({ verdict: "recommended" });
  const photoId = await create(`/api/owner/places/${id}/photos`, CLEAN_JPEG);
  const update = { name: "Da Finto", lat: 45, lng: 9, verdict: "not_convinced" };
  expect((await call("PUT", `/api/owner/places/${id}`, update)).status).toBe(204);

  expect((await call("GET", `${GUEST}/photos/${photoId}`)).status).toBe(404);
  const ownerPhoto = await call("GET", `/api/owner/photos/${photoId}`);
  expect(ownerPhoto.status).toBe(200);
  expect(ownerPhoto.headers.get("Cache-Control")).toBe("no-store");
});

test("a wrong share token is refused", async () => {
  expect((await call("GET", `/api/s/${"x".repeat(32)}/places`)).status).toBe(404);
});

test("an oversized login is refused before it is read", async () => {
  const response = await call("POST", "/api/login", { passphrase: "x".repeat(5000) });
  expect(response.status).toBe(413);
});

test("the wrong passphrase does not open a session", async () => {
  const response = await call("POST", "/api/login", { passphrase: "sbagliata" });
  expect(response.status).toBe(401);
  expect(response.headers.has("Set-Cookie")).toBe(false);
});

test.each([
  ["GET", "/api/owner/places"],
  ["GET", "/api/owner/share-link"],
  ["GET", "/api/owner/photos/x"],
  ["POST", "/api/owner/places"],
  ["PUT", "/api/owner/places/x"],
  ["PUT", "/api/owner/places/x/verdict"],
  ["DELETE", "/api/owner/places/x"],
  ["POST", "/api/owner/places/x/visits"],
  ["PUT", "/api/owner/visits/x"],
  ["DELETE", "/api/owner/visits/x"],
  ["POST", "/api/owner/places/x/photos"],
  ["DELETE", "/api/owner/photos/x"],
])("%s %s needs a login", async (method, path) => {
  const body = method === "POST" || method === "PUT" ? {} : undefined;
  expect((await call(method, path, body, { Cookie: "" })).status).toBe(401);
});

test("forged and expired sessions are refused", async () => {
  const [name, value] = cookie.split("=") as [string, string];
  const [expiresAt, signature] = value.split(".") as [string, string];
  const forged = [`${Number(expiresAt) + 1}.${signature}`, `${expiresAt}.`, "", `1.${signature}`];
  for (const session of forged) {
    const response = await call("GET", "/api/owner/places", undefined, {
      Cookie: `${name}=${session}`,
    });
    expect(response.status).toBe(401);
  }
});

test("missing secrets close the application instead of opening it", async () => {
  const request = (path: string, init?: RequestInit) =>
    app.request(ORIGIN + path, init, { ...env, SHARE_TOKEN: "", OWNER_PASSPHRASE: "" });
  expect((await request("/api/s/x/places")).status).toBe(500);
  const login = await request("/api/login", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ passphrase: "" }),
  });
  expect(login.status).toBe(500);
});

test("a form posted from another site is refused", async () => {
  const response = await call("POST", "/api/logout", undefined, {
    Origin: "https://evil.test",
    "Content-Type": "text/plain",
  });
  expect(response.status).toBe(403);
});

test("only name and position are required, and a new place waits to be judged", async () => {
  await createPlace();
  expect(await ownerPlaces()).toMatchObject([{ verdict: "to_judge", visits: [], photos: [] }]);
  expect((await call("POST", "/api/owner/places", { name: "Senza posizione" })).status).toBe(400);
});

test("a place keeps several visits, newest first, which can be corrected and removed", async () => {
  const id = await createPlace();
  const visits = `/api/owner/places/${id}/visits`;
  const first = await create(visits, { visitedOn: "2024-01-01" });
  const second = await create(visits, { visitedOn: "2025-01-01" });
  expect((await ownerPlaces())[0]!.visits.map((visit) => visit.id)).toEqual([second, first]);

  const correction = { visitedOn: "2026-01-01", note: "corretta" };
  expect((await call("PUT", `/api/owner/visits/${first}`, correction)).status).toBe(204);
  expect((await call("DELETE", `/api/owner/visits/${second}`)).status).toBe(204);
  expect((await ownerPlaces())[0]!.visits).toEqual([{ id: first, ...correction }]);
});

test("invalid visits and photos are refused", async () => {
  const id = await createPlace();
  const other = await createPlace();
  const otherVisit = await create(`/api/owner/places/${other}/visits`, { visitedOn: "2024-01-01" });
  const status = async (path: string, body: unknown) => (await call("POST", path, body)).status;

  const future = addDays(todayInRome(), 3);
  expect(await status(`/api/owner/places/${id}/visits`, { visitedOn: future })).toBe(400);
  expect(await status(`/api/owner/places/${id}/visits`, { visitedOn: "2026-02-31" })).toBe(400);
  expect(await status(`/api/owner/places/${id}/photos`, new Uint8Array([1, 2, 3]))).toBe(415);
  expect(await status(`/api/owner/places/${id}/photos?visit=${otherVisit}`, CLEAN_JPEG)).toBe(404);
});

test("deleting a place also removes its visits and photo files", async () => {
  const id = await createPlace();
  await create(`/api/owner/places/${id}/visits`, { visitedOn: "2024-01-01" });
  const photoId = await create(`/api/owner/places/${id}/photos`, CLEAN_JPEG);
  expect((await call("DELETE", `/api/owner/places/${id}`)).status).toBe(204);

  expect(await ownerPlaces()).toEqual([]);
  expect(await env.PHOTOS.head(photoId)).toBeNull();
  expect(await env.DB.prepare("SELECT count(*) AS n FROM visits").first("n")).toBe(0);
});

test("importing twice adds nothing, keeps later edits and shows nothing to guests", async () => {
  const place = { name: "Da Finto", lat: 45, lng: 9, googleKey: "123" };
  const other = { ...place, name: "Altro", googleKey: "456" };
  const add = async (...places: object[]) =>
    (await call("POST", "/api/owner/import", { places })).json<{ added: number }>();
  expect(await add(place)).toEqual({ added: 1 });
  const [imported] = await ownerPlaces();
  expect(imported).toMatchObject({ googleKey: "123", verdict: "to_judge", visits: [] });
  expect(await guestPlaces()).toEqual([]);

  const edited = { name: "Nome mio", lat: 46, lng: 10, verdict: "recommended", review: "Mia" };
  await call("PUT", `/api/owner/places/${imported!.id}`, edited);
  expect(await add(place, other)).toEqual({ added: 1 });
  const after = await ownerPlaces();
  expect(after).toHaveLength(2);
  expect(after.find(({ id }) => id === imported!.id)).toMatchObject({
    ...edited,
    googleKey: "123",
  });
  expect(JSON.stringify(await guestPlaces())).not.toMatch(/googleKey|123/);
});

test("an import with one wrong place adds none, and needs the login", async () => {
  const good = { name: "Da Finto", lat: 45, lng: 9, googleKey: "1" };
  const bad = { ...good, lat: 91, googleKey: "2" };
  expect((await call("POST", "/api/owner/import", { places: [good, bad] })).status).toBe(400);
  expect(await ownerPlaces()).toEqual([]);
  const noLogin = await call("POST", "/api/owner/import", { places: [good] }, { Cookie: "" });
  expect(noLogin.status).toBe(401);
});

test("a verdict changes alone, only to a known value and an existing place", async () => {
  const place = { name: "Osteria", lat: 1, lng: 2, review: "testo", privateNote: "nota" };
  const id = await create("/api/owner/places", place);
  const path = `/api/owner/places/${id}/verdict`;
  expect((await call("PUT", path, { verdict: "recommended", review: "altro" })).status).toBe(204);
  const [saved] = (await (await call("GET", "/api/owner/places")).json()) as OwnerPlace[];
  expect(saved).toMatchObject({ ...place, verdict: "recommended" });
  expect((await call("PUT", path, { verdict: "ottimo" })).status).toBe(400);
  const missing = "/api/owner/places/x/verdict";
  expect((await call("PUT", missing, { verdict: "to_judge" })).status).toBe(404);
});
