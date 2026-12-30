import { expect, test } from "vitest";
import type { OwnerPlace } from "../../src/shared/place";
import {
  alreadyThere,
  cityOf,
  googleKey,
  parseReviews,
  readExport,
} from "../../src/web/google-reviews";
import { collection, review, zip } from "../google-export";

const parse = (...features: object[]) => parseReviews(collection(...features))!;
const first = (...features: object[]) => parse(...features).candidates[0]!;

test("a review becomes a private place, with stars and date in the private note", () => {
  const { place, stars, isFood } = first(review("Da Finto"));
  expect(stars).toBe(4);
  expect(isFood).toBe(true);
  expect(place).toMatchObject({
    name: "Da Finto",
    lat: 45.4,
    lng: 9.1,
    city: "Milano",
    country: "Italia",
    verdict: "to_judge",
    review: "Recensione di Da Finto",
    privateNote: "Da Google Maps: 4 su 5, recensione del 12 marzo 2025.\nFood: 5 su 5",
  });
});

test("reviews without a name or a position are reported, not invented", () => {
  const found = parse(
    review("Senza punto", { coordinates: [0, 0] }),
    review("", {}),
    review("Buono"),
  );
  expect(found.candidates.map(({ place }) => place.name)).toEqual(["Buono"]);
  expect(found.skipped).toEqual(["Senza punto", "Posto senza nome"]);
});

test("stars alone are enough, starred places and drafts are not reviews", () => {
  const unpublished = { five_star_rating_published: undefined, review_text_published: undefined };
  expect(first(review("Solo stelle", { review_text_published: undefined })).place.review).toBe("");
  expect(
    parseReviews(collection(review("Bozza", { ...unpublished, review_text_draft: "x" }))),
  ).toBeNull();
  for (const other of ["", "[]", "null", '{"features":3}', '{"features":[null,1]}']) {
    expect(parseReviews(other)).toBeNull();
  }
});

test("a place that does not look like a restaurant is marked", () => {
  expect(first(review("Studio Inventato", { questions: [] })).isFood).toBe(false);
  expect(first(review("Trattoria Inventata", { questions: [] })).isFood).toBe(true);
});

test.each([
  ["Via Finta 1, 20100 Milano MI, Italia", "Milano"],
  ["1 Fake St, London SW1A 1AA, Regno Unito", "London"],
  ["1 Fake St, New York, NY 10001, USA", "New York"],
  ["Finta Str. 1, 10115 Berlin, Germania", "Berlin"],
  ["20100 Milano MI", "Milano"],
  ["Via Finta 1", ""],
  ["", ""],
])("the city of '%s' is '%s'", (address, city) => {
  expect(cityOf(address)).toBe(city);
});

test("two ways of writing the link of a place give the same key", () => {
  expect(googleKey("http://maps.google.com/?cid=255")).toBe("255");
  expect(googleKey("https://www.google.com/maps/place//data=!4m2!3m1!1s0x1:0xff")).toBe("255");
});

test("known places are recognized by key, or by a similar name nearby", () => {
  const { place } = first(review("Caffè Finto"));
  const other = (changes: Partial<OwnerPlace>) => [
    { ...place, googleKey: null, ...changes } as OwnerPlace,
  ];
  expect(
    alreadyThere(place, other({ googleKey: place.googleKey, name: "Altro", lat: 0 }))?.kind,
  ).toBe("imported");
  expect(alreadyThere(place, other({ name: "caffe finto", lat: 45.45 }))?.kind).toBe("similar");
  expect(alreadyThere(place, other({ name: "Caffè Finto Centro" }))?.kind).toBe("similar");
  expect(alreadyThere(place, other({ lat: 41 }))).toBeNull();
  expect(alreadyThere(place, other({ name: "Un altro" }))).toBeNull();
});

test.each([true, false])(
  "the reviews are found inside a zip (compressed: %s)",
  async (compress) => {
    const file = new Blob([
      new Uint8Array(
        zip(
          {
            "Takeout/foto.json": '{"title":"foto"}',
            "Takeout/Maps/Bewertungen.json": collection(review("Da Finto")),
          },
          compress,
        ),
      ),
    ]);
    expect((await readExport(file))?.candidates).toHaveLength(1);
  },
);

test("a file that is not an export is refused", async () => {
  expect(await readExport(new Blob(["ciao"]))).toBeNull();
  await expect(readExport(new Blob(["PK rotto"]))).rejects.toThrow();
});
