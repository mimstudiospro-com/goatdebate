-- ================= GOAT Debate — amp-up articles ======================
--
-- Run ONCE in the MAIN mimstudiospro project's SQL editor (Lovable Cloud:
-- Database > Manage > SQL editor), after the amp-up code is deployed.
-- Idempotent: safe to run again (ON CONFLICT DO NOTHING).
--
-- Seeds the four launch articles from the amp-up brief into the SHARED
-- main-project articles table (site = 'goat'). The bodies are the brief's
-- full texts, verbatim — no invented quotes, no invented stats.
-- author_id stays null: these are house articles, "Written by the house".
-- published_at is staggered so the list orders Messi, Jordan, Brady, Ali.
--
-- Verification (run one at a time in the SQL editor):
-- select slug, title, status from public.articles where site = 'goat' order by published_at desc;
--   -- expect the 4 slugs below, all status 'published'
-- select char_length(excerpt) from public.articles where site = 'goat';
--   -- expect every row <= 300

insert into public.articles (kind, slug, title, excerpt, body_markdown, status, published_at, site) values
  ('article', 'messi-vs-ronaldo-the-debate-that-will-never-die', 'Messi vs Ronaldo: The Debate That Will Never Die', 'For almost twenty years, football has had one argument, and it has two names. Messi has eight Ballon d''Or awards to Ronaldo''s five — and Ronaldo has scored more career goals than anyone in the history of the game.', 'For almost twenty years, football has had one argument, and it has two names. Lionel Messi and Cristiano Ronaldo did not just dominate the sport — they split it in half. Pick a side and you pick a whole way of watching football: Messi, the small genius who makes the impossible look casual, or Ronaldo, the machine who turned himself into the perfect goalscorer through sheer will.

The numbers refuse to settle it. Messi has eight Ballon d''Or awards to Ronaldo''s five. Ronaldo has scored more career goals than anyone in the history of the professional game. Messi won the World Cup in 2022, the one trophy his critics said he needed. Ronaldo won the European Championship in 2016, dragging Portugal to a title nobody expected.

That is the point. Every time one of them lands a blow, the other answers. Messi wins a World Cup; Ronaldo scores a hat-trick at 40. Ronaldo breaks a scoring record; Messi produces a pass that breaks physics. The debate survives because the evidence keeps growing on both sides.

So vote. But know this: nobody has ever won this argument, and nobody ever will. That is exactly why we keep having it.', 'published', '2026-12-02T15:00:00Z', 'goat'),
  ('article', 'jordan-vs-lebron-rings-vs-longevity', 'Jordan vs LeBron: Rings vs Longevity', 'Michael Jordan has six rings and never lost a Finals. LeBron James has played at the top for more than two decades and owns the all-time scoring record. Rings or longevity?', 'This is the simplest debate in sports and the hardest one to win. Michael Jordan has six rings and never lost a Finals. LeBron James has played at the top for more than two decades and owns the all-time scoring record. One is the perfect peak. The other is the impossible career.

The Jordan case is clean: six Finals, six wins, six Finals MVPs. He never needed a Game 7 to win a championship. His peak — roughly 1988 to 1998 — is the highest any basketball player has ever reached, and his 30.1 points per game for a career is still the best scoring average ever.

The LeBron case is a mountain: more points than anyone, more All-NBA selections than anyone, Finals appearances in three different decades, and a level of play at age 40 that no one in history has matched. He did not just have a prime. He had three of them.

Rings or longevity? Perfection or endurance? That is the whole debate, and it fits on one line: Jordan was the best for a decade. LeBron has been great for a generation. Your vote says which one you value more.', 'published', '2026-12-02T14:00:00Z', 'goat'),
  ('article', 'brady-vs-montana-who-owns-the-quarterback-crown', 'Brady vs Montana: Who Owns the Quarterback Crown?', 'Joe Montana never lost a Super Bowl. Tom Brady won seven of them. That is the entire argument, and somehow it still is not enough to settle anything.', 'Joe Montana never lost a Super Bowl. Tom Brady won seven of them. That is the entire argument, and somehow it still is not enough to settle anything.

Montana''s case is about the moments. Four Super Bowls, four wins, three Super Bowl MVPs, and a 92-yard drive in Super Bowl XXIII that is still the standard for clutch quarterback play. He was cool in a way that looked unfair — the game slowed down for him and sped up for everyone else.

Brady''s case is about the pile. Seven rings, five Super Bowl MVPs, more playoff wins than most franchises, and a career that lasted so long he won titles in two different decades with two different teams. He turned longevity into its own kind of dominance.

Montana was perfect when it mattered most. Brady mattered most more often than anyone. Pick your quarterback — and defend it in the comments.', 'published', '2026-12-02T13:00:00Z', 'goat'),
  ('article', 'ali-vs-tyson-the-dream-fight-that-never-happened', 'Ali vs Tyson: The Dream Fight That Never Happened', 'Muhammad Ali and Mike Tyson never shared a ring, and that is the tragedy of heavyweight boxing. Who wins the fight that never happened?', 'Muhammad Ali and Mike Tyson never shared a ring, and that is the tragedy of heavyweight boxing. Ali was the greatest showman the sport has ever had: fast, funny, and brave enough to take the hardest fights of his life after losing three and a half years of his prime. Tyson was the most feared puncher ever: 19 years old when he won the title, a storm that ended fights before the crowd had settled.

Ali''s case is the résumé: wins over Liston, Frazier, and Foreman, three-time heavyweight champion, and a cultural shadow no athlete has matched. Tyson''s case is the terror: 44 knockouts, the youngest heavyweight champion in history, and a peak so violent that opponents looked beaten before the first bell.

Styles make fights, and these two styles never met. Ali danced and talked; Tyson stalked and destroyed. Who wins the fight that never happened? That is your call — and it is the loudest debate on this site for a reason.', 'published', '2026-12-02T12:00:00Z', 'goat')
on conflict (site, slug) do nothing;
