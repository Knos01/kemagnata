import type { GuestPlace, OwnerPlace, PlaceInput, Verdict, VisitInput } from "../shared/place";
import { isRecent } from "../shared/recency";

interface PlaceRow {
  id: string;
  name: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  cuisine: string;
  price_level: number | null;
  verdict: Verdict;
  vegetarian_options: number;
  vegan_options: number;
  occasions: string;
  tags: string;
  review: string;
  private_note: string;
}
interface VisitRow {
  id: string;
  place_id: string;
  visited_on: string;
  note: string;
}
interface PhotoRow {
  id: string;
  place_id: string;
  visit_id: string | null;
}

export async function listOwnerPlaces(db: D1Database, today: string): Promise<OwnerPlace[]> {
  const [places, visits, photos] = await db.batch([
    db.prepare("SELECT * FROM places ORDER BY name COLLATE NOCASE, id"),
    db.prepare("SELECT * FROM visits ORDER BY visited_on DESC, id"),
    db.prepare("SELECT * FROM photos ORDER BY id"),
  ]);
  const visitsByPlace = Map.groupBy(visits!.results as VisitRow[], (row) => row.place_id);
  const photosByPlace = Map.groupBy(photos!.results as PhotoRow[], (row) => row.place_id);
  return (places!.results as PlaceRow[]).map((row) =>
    toOwnerPlace(row, visitsByPlace.get(row.id) ?? [], photosByPlace.get(row.id) ?? [], today),
  );
}

export async function listGuestPlaces(db: D1Database, today: string): Promise<GuestPlace[]> {
  const places = await listOwnerPlaces(db, today);
  return places.filter((place) => place.verdict === "recommended").map(toGuestPlace);
}

function toOwnerPlace(
  row: PlaceRow,
  visits: VisitRow[],
  photos: PhotoRow[],
  today: string,
): OwnerPlace {
  return {
    id: row.id,
    name: row.name,
    lat: row.lat,
    lng: row.lng,
    city: row.city,
    country: row.country,
    cuisine: row.cuisine,
    priceLevel: row.price_level,
    verdict: row.verdict,
    vegetarianOptions: row.vegetarian_options === 1,
    veganOptions: row.vegan_options === 1,
    occasions: JSON.parse(row.occasions) as string[],
    tags: JSON.parse(row.tags) as string[],
    review: row.review,
    privateNote: row.private_note,
    visitedRecently: isRecent(
      visits.map((visit) => visit.visited_on),
      today,
    ),
    visits: visits.map((visit) => ({
      id: visit.id,
      visitedOn: visit.visited_on,
      note: visit.note,
    })),
    photos: photos.map((photo) => ({ id: photo.id, visitId: photo.visit_id })),
  };
}

/** Fields are listed one by one, so a new private field is never published by accident. */
function toGuestPlace(place: OwnerPlace): GuestPlace {
  return {
    id: place.id,
    name: place.name,
    lat: place.lat,
    lng: place.lng,
    city: place.city,
    country: place.country,
    cuisine: place.cuisine,
    priceLevel: place.priceLevel,
    vegetarianOptions: place.vegetarianOptions,
    veganOptions: place.veganOptions,
    occasions: place.occasions,
    tags: place.tags,
    review: place.review,
    visitedRecently: place.visitedRecently,
    photos: place.photos.map((photo) => ({ id: photo.id })),
  };
}

function placeValues(input: PlaceInput) {
  return [
    input.name,
    input.lat,
    input.lng,
    input.city,
    input.country,
    input.cuisine,
    input.priceLevel,
    input.verdict,
    Number(input.vegetarianOptions),
    Number(input.veganOptions),
    JSON.stringify(input.occasions),
    JSON.stringify(input.tags),
    input.review,
    input.privateNote,
  ];
}

export async function createPlace(db: D1Database, input: PlaceInput): Promise<string> {
  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO places (name, lat, lng, city, country, cuisine, price_level, verdict,
         vegetarian_options, vegan_options, occasions, tags, review, private_note, id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(...placeValues(input), id)
    .run();
  return id;
}

export async function updatePlace(db: D1Database, id: string, input: PlaceInput) {
  const result = await db
    .prepare(
      `UPDATE places SET name = ?, lat = ?, lng = ?, city = ?, country = ?, cuisine = ?,
         price_level = ?, verdict = ?, vegetarian_options = ?, vegan_options = ?,
         occasions = ?, tags = ?, review = ?, private_note = ?
       WHERE id = ?`,
    )
    .bind(...placeValues(input), id)
    .run();
  return result.meta.changes > 0;
}

/** Delete the place and return its photo ids, or null when it does not exist. */
export async function deletePlace(db: D1Database, id: string): Promise<string[] | null> {
  const [photos, , , places] = await db.batch<{ id: string }>([
    db.prepare("SELECT id FROM photos WHERE place_id = ?").bind(id),
    db.prepare("DELETE FROM photos WHERE place_id = ?").bind(id),
    db.prepare("DELETE FROM visits WHERE place_id = ?").bind(id),
    db.prepare("DELETE FROM places WHERE id = ? RETURNING id").bind(id),
  ]);
  return places!.results.length > 0 ? photos!.results.map((photo) => photo.id) : null;
}

export async function placeExists(db: D1Database, id: string): Promise<boolean> {
  return (await db.prepare("SELECT 1 FROM places WHERE id = ?").bind(id).first()) !== null;
}

export async function createVisit(db: D1Database, placeId: string, input: VisitInput) {
  const id = crypto.randomUUID();
  await db
    .prepare("INSERT INTO visits (id, place_id, visited_on, note) VALUES (?, ?, ?, ?)")
    .bind(id, placeId, input.visitedOn, input.note)
    .run();
  return id;
}

export async function updateVisit(db: D1Database, id: string, input: VisitInput) {
  const result = await db
    .prepare("UPDATE visits SET visited_on = ?, note = ? WHERE id = ?")
    .bind(input.visitedOn, input.note, id)
    .run();
  return result.meta.changes > 0;
}

export async function deleteVisit(db: D1Database, id: string): Promise<boolean> {
  const row = await db.prepare("DELETE FROM visits WHERE id = ? RETURNING id").bind(id).first();
  return row !== null;
}

export async function visitBelongsTo(db: D1Database, visitId: string, placeId: string) {
  const query = db.prepare("SELECT 1 FROM visits WHERE id = ? AND place_id = ?");
  return (await query.bind(visitId, placeId).first()) !== null;
}

export async function createPhoto(db: D1Database, photo: PhotoRow): Promise<void> {
  await db
    .prepare("INSERT INTO photos (id, place_id, visit_id) VALUES (?, ?, ?)")
    .bind(photo.id, photo.place_id, photo.visit_id)
    .run();
}

export async function deletePhoto(db: D1Database, id: string): Promise<boolean> {
  const row = await db.prepare("DELETE FROM photos WHERE id = ? RETURNING id").bind(id).first();
  return row !== null;
}

export async function isPublishedPhoto(db: D1Database, id: string): Promise<boolean> {
  const query = db.prepare(
    `SELECT 1 FROM photos JOIN places ON places.id = photos.place_id
     WHERE photos.id = ? AND places.verdict = 'recommended'`,
  );
  return (await query.bind(id).first()) !== null;
}
