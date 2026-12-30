import { expect, test } from "vitest";
import type { GuestPlace } from "../../src/shared/place";
import { affinity, suggest, type Votes } from "../../src/shared/taste";

const place = (id: string, fields: Partial<GuestPlace> = {}): GuestPlace => ({
  id,
  name: id,
  lat: 0,
  lng: 0,
  city: "",
  country: "",
  cuisine: "",
  priceLevel: null,
  vegetarianOptions: false,
  veganOptions: false,
  occasions: [],
  tags: [],
  review: "",
  visitedRecently: false,
  photos: [],
  ...fields,
});
const names = (places: GuestPlace[], votes: Votes, candidates = places) =>
  suggest(candidates, places, votes).map((item) => item.place.name);

test("affinity counts likes among votes, and ignores places no longer shared", () => {
  const places = [place("a"), place("b"), place("c")];
  const votes: Votes = { a: "liked", b: "disliked", gone: "disliked" };
  expect(affinity(places, votes)).toEqual({ agreed: 1, total: 2 });
});

test("without a liked place nothing is suggested", () => {
  const places = [place("a", { cuisine: "ramen" }), place("b", { cuisine: "ramen" })];
  expect(names(places, {})).toEqual([]);
  expect(names(places, { a: "disliked" })).toEqual([]);
});

test("the same cuisine counts more than the same occasion, and the price alone does not count", () => {
  const places = [
    place("liked", { cuisine: "Caffè", priceLevel: 2, occasions: ["amici"] }),
    place("price", { cuisine: "sushi", priceLevel: 2 }),
    place("occasion", { cuisine: "sushi", occasions: ["amici"] }),
    place("cuisine", { cuisine: "caffe", priceLevel: 4 }),
    place("nothing", { cuisine: "pizza" }),
  ];
  expect(names(places, { liked: "liked" })).toEqual(["cuisine", "occasion"]);
});

test("a dislike outweighs a weaker resemblance to a liked place", () => {
  const places = [
    place("liked", { cuisine: "pizza", occasions: ["amici"] }),
    place("disliked", { cuisine: "ramen" }),
    place("candidate", { cuisine: "ramen", occasions: ["amici"] }),
  ];
  expect(names(places, { liked: "liked", disliked: "disliked" })).toEqual([]);
});

test("voted and filtered places are not suggested, and the reason is explained", () => {
  const liked = place("liked", { cuisine: "ramen", tags: ["bancone"], occasions: ["amici"] });
  const wanted = place("wanted", { cuisine: "ramen", tags: ["bancone"] });
  const filtered = place("filtered", { cuisine: "ramen" });
  const result = suggest([liked, wanted], [liked, wanted, filtered], { liked: "liked" });
  expect(result).toEqual([{ place: wanted, because: liked, shared: ["cucina ramen", "bancone"] }]);
});
