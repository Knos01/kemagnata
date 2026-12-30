-- Which Google Maps place an imported row came from. Never sent to guests.
ALTER TABLE places ADD COLUMN google_key TEXT;
CREATE UNIQUE INDEX places_by_google_key ON places (google_key);
