CREATE TABLE places (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng REAL NOT NULL CHECK (lng BETWEEN -180 AND 180),
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  cuisine TEXT NOT NULL,
  price_level INTEGER CHECK (price_level BETWEEN 1 AND 4),
  verdict TEXT NOT NULL CHECK (verdict IN ('recommended', 'not_convinced', 'to_judge')),
  vegetarian_options INTEGER NOT NULL CHECK (vegetarian_options IN (0, 1)),
  vegan_options INTEGER NOT NULL CHECK (vegan_options IN (0, 1)),
  occasions TEXT NOT NULL CHECK (json_valid(occasions)),
  tags TEXT NOT NULL CHECK (json_valid(tags)),
  review TEXT NOT NULL,
  private_note TEXT NOT NULL
);

CREATE TABLE visits (
  id TEXT PRIMARY KEY,
  place_id TEXT NOT NULL REFERENCES places (id) ON DELETE CASCADE,
  visited_on TEXT NOT NULL,
  note TEXT NOT NULL
);
CREATE INDEX visits_by_place ON visits (place_id);

CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  place_id TEXT NOT NULL REFERENCES places (id) ON DELETE CASCADE,
  visit_id TEXT REFERENCES visits (id) ON DELETE SET NULL
);
CREATE INDEX photos_by_place ON photos (place_id);
