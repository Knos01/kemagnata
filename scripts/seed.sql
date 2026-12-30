-- Invented places for local development. None of them exists.
INSERT INTO places (id, name, lat, lng, city, country, cuisine, price_level, verdict,
  vegetarian_options, vegan_options, occasions, tags, review, private_note) VALUES
  ('demo-1', 'Trattoria Immaginaria', 45.0703, 7.6869, 'Torino', 'Italia', 'piemontese', 2, 'recommended', 1, 0, '["amici","famiglia"]', '["dehors"]', 'Agnolotti al sugo come si deve e porzioni generose.', 'Chiedere il tavolo vicino alla finestra.'),
  ('demo-2', 'Ramen Inventato', 35.6762, 139.6503, 'Tokyo', 'Giappone', 'ramen', 1, 'recommended', 0, 0, '["veloce"]', '["bancone"]', 'Brodo intenso, si mangia in venti minuti.', ''),
  ('demo-3', 'Tasca de Fantasia', 38.7223, -9.1393, 'Lisbona', 'Portogallo', 'portoghese', 2, 'recommended', 1, 1, '["cena in due"]', '["pesce"]', 'Polpo tenerissimo e verdure alla brace.', ''),
  ('demo-4', 'Bistrot Che Non C''è', 48.8566, 2.3522, 'Parigi', 'Francia', 'francese', 4, 'not_convinced', 0, 0, '[]', '[]', 'Piatti tiepidi e attesa lunga.', ''),
  ('demo-5', 'Pizzeria Segnaposto', 40.8518, 14.2681, 'Napoli', 'Italia', 'pizza', 1, 'to_judge', 1, 0, '[]', '[]', '', '');
INSERT INTO visits VALUES
  ('demo-visit-1', 'demo-1', '2024-05-04', 'Prima volta.'),
  ('demo-visit-2', 'demo-1', date('now', '-20 days'), 'Ancora meglio.'),
  ('demo-visit-3', 'demo-2', '2023-10-10', '');
