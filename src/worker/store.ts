import type {
  GuestPlace,
  ImportedPlace,
  OwnerPlace,
  PlaceInput,
  Verdict,
  VisitInput,
} from "../shared/place";
import { recentCutoff } from "../shared/recency";

interface PublicPlaceRow {
  id: string;
  name: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  cuisine: string;
  price_level: number | null;
  vegetarian_options: number;
  vegan_options: number;
  occasions: string;
  tags: string;
  review: string;
}
interface OwnerPlaceRow extends PublicPlaceRow {
  verdict: Verdict;
  private_note: string;
  google_key: string | null;
}
interface GuestPlaceRow extends PublicPlaceRow {
  latest_visit: string | null;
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

const PUBLIC_COLUMNS = `id, name, lat, lng, city, country, cuisine, price_level,
  vegetarian_options, vegan_options, occasions, tags, review`;

export async function listOwnerPlaces(db: D1Database, today: string): Promise<OwnerPlace[]> {
  const [places, visits, photos] = await db.batch([
    db.prepare(
      `SELECT ${PUBLIC_COLUMNS}, verdict, private_note, google_key FROM places ORDER BY name COLLATE NOCASE, id`,
    ),
    db.prepare("SELECT id, place_id, visited_on, note FROM visits ORDER BY visited_on DESC, id"),
    db.prepare("SELECT id, place_id, visit_id FROM photos ORDER BY id"),
  ]);
  const visitsByPlace = Map.groupBy(visits!.results as VisitRow[], (row) => row.place_id);
  const photosByPlace = Map.groupBy(photos!.results as PhotoRow[], (row) => row.place_id);
  const cutoff = recentCutoff(today);

  return (places!.results as OwnerPlaceRow[]).map((row) => {
    const ownVisits = visitsByPlace.get(row.id) ?? [];
    const latestVisit = ownVisits[0]?.visited_on;
    return {
      ...publicFields(row),
      visitedRecently: latestVisit !== undefined && latestVisit > cutoff,
      verdict: row.verdict,
      privateNote: row.private_note,
      googleKey: row.google_key,
      visits: ownVisits.map(({ id, visited_on, note }) => ({ id, visitedOn: visited_on, note })),
      photos: (photosByPlace.get(row.id) ?? []).map(({ id, visit_id }) => ({
        id,
        visitId: visit_id,
      })),
    };
  });
}

/** Hidden places, private notes and verdicts are not even read from the database. */
export async function listGuestPlaces(db: D1Database, today: string): Promise<GuestPlace[]> {
  const [places, photos] = await db.batch([
    db.prepare(
      `SELECT ${PUBLIC_COLUMNS},
         (SELECT max(visited_on) FROM visits WHERE place_id = places.id) AS latest_visit
       FROM places WHERE verdict = 'recommended' ORDER BY name COLLATE NOCASE, id`,
    ),
    db.prepare(
      `SELECT photos.id, photos.place_id FROM photos JOIN places ON places.id = photos.place_id
       WHERE places.verdict = 'recommended' ORDER BY photos.id`,
    ),
  ]);
  const photosByPlace = Map.groupBy(
    photos!.results as Pick<PhotoRow, "id" | "place_id">[],
    (row) => row.place_id,
  );
  const cutoff = recentCutoff(today);

  return (places!.results as GuestPlaceRow[]).map((row) => ({
    ...publicFields(row),
    visitedRecently: row.latest_visit !== null && row.latest_visit > cutoff,
    photos: (photosByPlace.get(row.id) ?? []).map(({ id }) => ({ id })),
  }));
}

/** Fields are listed one by one, so a new private field is never published by accident. */
function publicFields(row: PublicPlaceRow): Omit<GuestPlace, "visitedRecently" | "photos"> {
  return {
    id: row.id,
    name: row.name,
    lat: row.lat,
    lng: row.lng,
    city: row.city,
    country: row.country,
    cuisine: row.cuisine,
    priceLevel: row.price_level,
    vegetarianOptions: row.vegetarian_options === 1,
    veganOptions: row.vegan_options === 1,
    occasions: JSON.parse(row.occasions) as string[],
    tags: JSON.parse(row.tags) as string[],
    review: row.review,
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

const INSERT_PLACE = `INSERT INTO places (name, lat, lng, city, country, cuisine, price_level,
    verdict, vegetarian_options, vegan_options, occasions, tags, review, private_note, id, google_key)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

export async function createPlace(db: D1Database, input: PlaceInput): Promise<string> {
  const id = crypto.randomUUID();
  await db
    .prepare(INSERT_PLACE)
    .bind(...placeValues(input), id, null)
    .run();
  return id;
}

/** All or none. A place imported before is left as it is. Returns how many were added. */
export async function importPlaces(db: D1Database, places: ImportedPlace[]): Promise<number> {
  const insert = db.prepare(`${INSERT_PLACE} ON CONFLICT (google_key) DO NOTHING`);
  const results = await db.batch(
    places.map((place) => insert.bind(...placeValues(place), crypto.randomUUID(), place.googleKey)),
  );
  return results.filter((result) => result.meta.changes > 0).length;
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

export async function setVerdict(db: D1Database, id: string, verdict: Verdict): Promise<boolean> {
  const update = db.prepare("UPDATE places SET verdict = ? WHERE id = ?");
  return (await update.bind(verdict, id).run()).meta.changes > 0;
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
