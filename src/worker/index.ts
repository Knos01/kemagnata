import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import {
  importSchema,
  placeInputSchema,
  verdictInputSchema,
  visitInputSchema,
  type VisitInput,
} from "../shared/place";
import { addDays, todayInRome } from "../shared/recency";
import { logIn, logOut, ownerOnly, shareLinkOnly, type AppEnv } from "./auth";
import { stripJpegMetadata } from "./jpeg";
import * as store from "./store";

const MAX_BODY_BYTES = 5 * 1024 * 1024;
const MAX_LOGIN_BYTES = 4 * 1024;
// How long a photo can outlive its publication in a browser that already showed it.
const GUEST_PHOTO_CACHE = "private, max-age=3600";
const OWNER_PHOTO_CACHE = "no-store"; // Private photos must not outlive the session.

const app = new Hono<AppEnv>();

app.use("/api/*", async (c, next) => {
  await next();
  c.header("X-Robots-Tag", "noindex, nofollow");
  c.header("Referrer-Policy", "no-referrer");
  c.header("X-Content-Type-Options", "nosniff");
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
});
app.use("/api/*", csrf());
app.use("/api/login", bodyLimit({ maxSize: MAX_LOGIN_BYTES }));
app.use("/api/*", bodyLimit({ maxSize: MAX_BODY_BYTES }));

app.onError((error, c) => {
  if (error instanceof HTTPException) return c.json({ error: error.message }, error.status);
  console.error("request_failed", error.message);
  return c.json({ error: "Internal error" }, 500);
});
app.notFound((c) => c.json({ error: "Not found" }, 404));

// The page behind a secret link. Any other unknown address, such as an old asset, is a 404.
app.get("/s/*", (c) => c.env.ASSETS.fetch(new URL("/", c.req.url)));

// Guests: read only, recommended places only.
app.use("/api/s/:token/*", shareLinkOnly);
app.get("/api/s/:token/places", async (c) =>
  c.json(await store.listGuestPlaces(c.env.DB, todayInRome())),
);
app.get("/api/s/:token/photos/:id", async (c) => {
  const id = c.req.param("id");
  if (!(await store.isPublishedPhoto(c.env.DB, id))) throw notFound();
  return photoResponse(c, id, GUEST_PHOTO_CACHE);
});

// Owner session.
app.post("/api/login", async (c) => {
  const { passphrase } = await readJson(c, z.object({ passphrase: z.string().max(500) }));
  if (!(await logIn(c, passphrase))) throw new HTTPException(401, { message: "Wrong passphrase" });
  return c.body(null, 204);
});
app.post("/api/logout", (c) => {
  logOut(c);
  return c.body(null, 204);
});

// Owner: everything.
app.use("/api/owner/*", ownerOnly);
app.get("/api/owner/places", async (c) =>
  c.json(await store.listOwnerPlaces(c.env.DB, todayInRome())),
);
app.get("/api/owner/share-link", (c) => c.json({ path: `/s/${c.env.SHARE_TOKEN}` }));
app.post("/api/owner/places", async (c) => {
  const id = await store.createPlace(c.env.DB, await readJson(c, placeInputSchema));
  return c.json({ id }, 201);
});
app.post("/api/owner/import", async (c) => {
  const { places } = await readJson(c, importSchema);
  return c.json({ added: await store.importPlaces(c.env.DB, places) });
});
app.put("/api/owner/places/:id", async (c) => {
  const input = await readJson(c, placeInputSchema);
  if (!(await store.updatePlace(c.env.DB, c.req.param("id"), input))) throw notFound();
  return c.body(null, 204);
});
app.put("/api/owner/places/:id/verdict", async (c) => {
  const { verdict } = await readJson(c, verdictInputSchema);
  if (!(await store.setVerdict(c.env.DB, c.req.param("id"), verdict))) throw notFound();
  return c.body(null, 204);
});
app.delete("/api/owner/places/:id", async (c) => {
  const photoIds = await store.deletePlace(c.env.DB, c.req.param("id"));
  if (photoIds === null) throw notFound();
  if (photoIds.length > 0) await c.env.PHOTOS.delete(photoIds);
  return c.body(null, 204);
});

app.post("/api/owner/places/:id/visits", async (c) => {
  const input = await readVisit(c);
  const placeId = c.req.param("id");
  if (!(await store.placeExists(c.env.DB, placeId))) throw notFound();
  return c.json({ id: await store.createVisit(c.env.DB, placeId, input) }, 201);
});
app.put("/api/owner/visits/:id", async (c) => {
  const input = await readVisit(c);
  if (!(await store.updateVisit(c.env.DB, c.req.param("id"), input))) throw notFound();
  return c.body(null, 204);
});
app.delete("/api/owner/visits/:id", async (c) => {
  if (!(await store.deleteVisit(c.env.DB, c.req.param("id")))) throw notFound();
  return c.body(null, 204);
});

app.post("/api/owner/places/:id/photos", async (c) => {
  const placeId = c.req.param("id");
  const visitId = c.req.query("visit") ?? null;
  if (!(await store.placeExists(c.env.DB, placeId))) throw notFound();
  if (visitId && !(await store.visitBelongsTo(c.env.DB, visitId, placeId))) throw notFound();

  const image = stripJpegMetadata(new Uint8Array(await c.req.arrayBuffer()));
  if (!image) throw new HTTPException(415, { message: "Only JPEG photos are accepted" });

  const id = crypto.randomUUID();
  await c.env.PHOTOS.put(id, image, { httpMetadata: { contentType: "image/jpeg" } });
  try {
    await store.createPhoto(c.env.DB, { id, place_id: placeId, visit_id: visitId });
  } catch (error) {
    await c.env.PHOTOS.delete(id);
    throw error;
  }
  return c.json({ id }, 201);
});
app.get("/api/owner/photos/:id", (c) => photoResponse(c, c.req.param("id"), OWNER_PHOTO_CACHE));
app.delete("/api/owner/photos/:id", async (c) => {
  const id = c.req.param("id");
  if (!(await store.deletePhoto(c.env.DB, id))) throw notFound();
  await c.env.PHOTOS.delete(id);
  return c.body(null, 204);
});

function notFound(): HTTPException {
  return new HTTPException(404, { message: "Not found" });
}

async function readJson<T extends z.ZodType>(c: Context<AppEnv>, schema: T): Promise<z.output<T>> {
  const body: unknown = await c.req.json().catch(() => undefined);
  const result = schema.safeParse(body);
  if (!result.success) throw new HTTPException(400, { message: z.prettifyError(result.error) });
  return result.data;
}

async function readVisit(c: Context<AppEnv>): Promise<VisitInput> {
  const input = await readJson(c, visitInputSchema);
  // One day of tolerance: the owner may be travelling east of Rome.
  if (input.visitedOn > addDays(todayInRome(), 1)) {
    throw new HTTPException(400, { message: "A visit cannot be in the future" });
  }
  return input;
}

/** No upload date, ETag or other storage metadata: they would hint at when a visit happened. */
async function photoResponse(
  c: Context<AppEnv>,
  id: string,
  cacheControl: string,
): Promise<Response> {
  const object = await c.env.PHOTOS.get(id);
  if (!object) throw notFound();
  return c.body(object.body, 200, {
    "Content-Type": "image/jpeg",
    "Cache-Control": cacheControl,
  });
}

export default app;
