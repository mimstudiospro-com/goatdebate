-- ================= GOAT Debate — add debates #11-22 =================
--
-- Run ONCE in the Supabase SQL editor on a database that already has
-- the other 10 debates (schema.sql v1). Idempotent: safe to run again
-- (ON CONFLICT DO NOTHING).
--
-- Adds the 12 amp-up debates (22 total) + both contenders each.
-- Taglines use only established public facts.
-- Fixed UUIDs match src/lib/debates.ts exactly.
--
-- Slugs added: phelps-vs-bolt, gretzky-vs-orr, ruth-vs-aaron, biles-vs-comaneci, djokovic-vs-nadal, jackson-vs-prince, mayweather-vs-pacquiao, verstappen-vs-senna, curry-vs-magic, kobe-vs-lebron, wilt-vs-russell, taurasi-vs-bird
--
-- Verification (run one at a time in the SQL editor):
-- select count(*) from public.debates;        -- expect 22
-- select count(*) from public.contenders;     -- expect 44

insert into public.debates (id, slug, title, sport) values
  ('b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1', 'phelps-vs-bolt', 'Phelps vs Bolt', 'Olympics'),
  ('b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1', 'gretzky-vs-orr', 'Gretzky vs Orr', 'Hockey'),
  ('b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1', 'ruth-vs-aaron', 'Ruth vs Aaron', 'Baseball'),
  ('c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1', 'biles-vs-comaneci', 'Biles vs Comaneci', 'Gymnastics'),
  ('c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1', 'djokovic-vs-nadal', 'Djokovic vs Nadal', 'Tennis'),
  ('c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1', 'jackson-vs-prince', 'Jackson vs Prince', 'Pop Music'),
  ('d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1', 'mayweather-vs-pacquiao', 'Mayweather vs Pacquiao', 'Boxing'),
  ('d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1', 'verstappen-vs-senna', 'Verstappen vs Senna', 'Formula 1'),
  ('d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1', 'curry-vs-magic', 'Curry vs Magic', 'Basketball'),
  ('e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1', 'kobe-vs-lebron', 'Kobe vs LeBron', 'Basketball'),
  ('e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1', 'wilt-vs-russell', 'Wilt vs Russell', 'Basketball'),
  ('e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1', 'taurasi-vs-bird', 'Taurasi vs Bird', 'Women''s Basketball')
on conflict (slug) do nothing;

insert into public.contenders (id, debate_id, name, tagline, sort_order) values
  ('b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b2', 'b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1', 'Michael Phelps', '23 Olympic golds', 1),
  ('b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b3', 'b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1', 'Usain Bolt', '8 Olympic golds', 2),
  ('b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2', 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1', 'Wayne Gretzky', '894 goals', 1),
  ('b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b3', 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1', 'Bobby Orr', 'The defenceman who changed hockey', 2),
  ('b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b2', 'b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1', 'Babe Ruth', '714 home runs', 1),
  ('b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b3', 'b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1', 'Hank Aaron', '755 home runs', 2),
  ('c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c2', 'c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1', 'Simone Biles', '23 world golds', 1),
  ('c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c3', 'c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1', 'Nadia Comaneci', 'The first perfect 10', 2),
  ('c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c2', 'c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1', 'Novak Djokovic', '24 Grand Slams', 1),
  ('c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c3', 'c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1', 'Rafael Nadal', '14 French Opens', 2),
  ('c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c2', 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1', 'Michael Jackson', 'King of Pop', 1),
  ('c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3', 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1', 'Prince', 'Purple Rain', 2),
  ('d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d2', 'd1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1', 'Floyd Mayweather', '50-0, never beaten', 1),
  ('d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d3', 'd1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1', 'Manny Pacquiao', 'Champion in eight divisions', 2),
  ('d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d2', 'd2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1', 'Max Verstappen', 'Four straight world titles', 1),
  ('d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d3', 'd2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1', 'Ayrton Senna', 'Master of the rain', 2),
  ('d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d2', 'd3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1', 'Stephen Curry', '4 rings, changed the game', 1),
  ('d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d3', 'd3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1', 'Magic Johnson', '5 rings, Showtime', 2),
  ('e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e2', 'e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1', 'Kobe Bryant', '5 rings, Mamba Mentality', 1),
  ('e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e3', 'e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1', 'LeBron James', 'All-time scoring leader, 4 rings', 2),
  ('e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e2', 'e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1', 'Wilt Chamberlain', '100 points in one game', 1),
  ('e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e3', 'e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1', 'Bill Russell', '11 rings in 13 seasons', 2),
  ('e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e2', 'e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1', 'Diana Taurasi', 'All-time leading scorer', 1),
  ('e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e3', 'e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1', 'Sue Bird', '4 titles, 5 Olympic golds', 2)
on conflict (id) do nothing;
