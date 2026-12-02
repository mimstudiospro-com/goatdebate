export interface Contender {
  id: string;
  debate_id: string;
  name: string;
  tagline: string;
  sort_order: number;
}

export interface Debate {
  id: string;
  slug: string;
  title: string;
  sport: string;
  contenders: Contender[];
}

/**
 * The 22 debates. Taglines use only established public facts.
 * This mirrors supabase/schema.sql exactly (same slugs, titles, sports,
 * names and taglines) so the app can render before the database is
 * connected — voting is disabled until then.
 */
export const SEED_DEBATES: Debate[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "messi-vs-ronaldo",
    title: "Messi vs Ronaldo",
    sport: "Football",
    contenders: [
      {
        id: "11111111-1111-4111-8111-111111111112",
        debate_id: "11111111-1111-4111-8111-111111111111",
        name: "Lionel Messi",
        tagline: "8× Ballon d'Or",
        sort_order: 1,
      },
      {
        id: "11111111-1111-4111-8111-111111111113",
        debate_id: "11111111-1111-4111-8111-111111111111",
        name: "Cristiano Ronaldo",
        tagline: "5× Ballon d'Or",
        sort_order: 2,
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "jordan-vs-lebron",
    title: "Jordan vs LeBron",
    sport: "Basketball",
    contenders: [
      {
        id: "22222222-2222-4222-8222-222222222223",
        debate_id: "22222222-2222-4222-8222-222222222222",
        name: "Michael Jordan",
        tagline: "6× NBA champion",
        sort_order: 1,
      },
      {
        id: "22222222-2222-4222-8222-222222222224",
        debate_id: "22222222-2222-4222-8222-222222222222",
        name: "LeBron James",
        tagline: "NBA all-time scoring leader",
        sort_order: 2,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "brady-vs-montana",
    title: "Brady vs Montana",
    sport: "American Football",
    contenders: [
      {
        id: "33333333-3333-4333-8333-333333333335",
        debate_id: "33333333-3333-4333-8333-333333333333",
        name: "Tom Brady",
        tagline: "7× Super Bowl champion",
        sort_order: 1,
      },
      {
        id: "33333333-3333-4333-8333-333333333336",
        debate_id: "33333333-3333-4333-8333-333333333333",
        name: "Joe Montana",
        tagline: "4× Super Bowl champion",
        sort_order: 2,
      },
    ],
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    slug: "ali-vs-tyson",
    title: "Ali vs Tyson",
    sport: "Boxing",
    contenders: [
      {
        id: "44444444-4444-4444-8444-444444444445",
        debate_id: "44444444-4444-4444-8444-444444444444",
        name: "Muhammad Ali",
        tagline: "3× heavyweight champion",
        sort_order: 1,
      },
      {
        id: "44444444-4444-4444-8444-444444444446",
        debate_id: "44444444-4444-4444-8444-444444444444",
        name: "Mike Tyson",
        tagline: "Youngest heavyweight champion",
        sort_order: 2,
      },
    ],
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    slug: "federer-vs-nadal",
    title: "Federer vs Nadal",
    sport: "Tennis",
    contenders: [
      {
        id: "55555555-5555-4555-8555-555555555557",
        debate_id: "55555555-5555-4555-8555-555555555555",
        name: "Roger Federer",
        tagline: "20 Grand Slams",
        sort_order: 1,
      },
      {
        id: "55555555-5555-4555-8555-555555555558",
        debate_id: "55555555-5555-4555-8555-555555555555",
        name: "Rafael Nadal",
        tagline: "22 Grand Slams",
        sort_order: 2,
      },
    ],
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    slug: "serena-vs-graf",
    title: "Serena Williams vs Steffi Graf",
    sport: "Women's Tennis",
    contenders: [
      {
        id: "66666666-6666-4666-8666-666666666667",
        debate_id: "66666666-6666-4666-8666-666666666666",
        name: "Serena Williams",
        tagline: "23 Grand Slams",
        sort_order: 1,
      },
      {
        id: "66666666-6666-4666-8666-666666666668",
        debate_id: "66666666-6666-4666-8666-666666666666",
        name: "Steffi Graf",
        tagline: "22 Grand Slams",
        sort_order: 2,
      },
    ],
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    slug: "hamilton-vs-schumacher",
    title: "Hamilton vs Schumacher",
    sport: "Formula 1",
    contenders: [
      {
        id: "77777777-7777-4777-8777-777777777778",
        debate_id: "77777777-7777-4777-8777-777777777777",
        name: "Lewis Hamilton",
        tagline: "7× world champion",
        sort_order: 1,
      },
      {
        id: "77777777-7777-4777-8777-777777777779",
        debate_id: "77777777-7777-4777-8777-777777777777",
        name: "Michael Schumacher",
        tagline: "7× world champion",
        sort_order: 2,
      },
    ],
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    slug: "woods-vs-nicklaus",
    title: "Woods vs Nicklaus",
    sport: "Golf",
    contenders: [
      {
        id: "88888888-8888-4888-8888-888888888889",
        debate_id: "88888888-8888-4888-8888-888888888888",
        name: "Tiger Woods",
        tagline: "15 majors",
        sort_order: 1,
      },
      {
        id: "88888888-8888-4888-8888-88888888888a",
        debate_id: "88888888-8888-4888-8888-888888888888",
        name: "Jack Nicklaus",
        tagline: "18 majors",
        sort_order: 2,
      },
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    slug: "pele-vs-maradona",
    title: "Pelé vs Maradona",
    sport: "Football",
    contenders: [
      {
        id: "99999999-9999-4999-8999-99999999999a",
        debate_id: "99999999-9999-4999-8999-999999999999",
        name: "Pelé",
        tagline: "3× World Cup winner",
        sort_order: 1,
      },
      {
        id: "99999999-9999-4999-8999-99999999999b",
        debate_id: "99999999-9999-4999-8999-999999999999",
        name: "Diego Maradona",
        tagline: "1986 World Cup winner",
        sort_order: 2,
      },
    ],
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "beyonce-vs-taylor-swift",
    title: "Beyoncé vs Taylor Swift",
    sport: "Pop Music",
    contenders: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaab",
        debate_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: "Beyoncé",
        tagline: "35× Grammy winner",
        sort_order: 1,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaac",
        debate_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: "Taylor Swift",
        tagline: "14× Grammy winner",
        sort_order: 2,
      },
    ],
  },
  {
    id: "b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1",
    slug: "phelps-vs-bolt",
    title: "Phelps vs Bolt",
    sport: "Olympics",
    contenders: [
      {
        id: "b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b2",
        debate_id: "b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1",
        name: "Michael Phelps",
        tagline: "23 Olympic golds",
        sort_order: 1,
      },
      {
        id: "b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b3",
        debate_id: "b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1",
        name: "Usain Bolt",
        tagline: "8 Olympic golds",
        sort_order: 2,
      },
    ],
  },
  {
    id: "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1",
    slug: "gretzky-vs-orr",
    title: "Gretzky vs Orr",
    sport: "Hockey",
    contenders: [
      {
        id: "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2",
        debate_id: "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1",
        name: "Wayne Gretzky",
        tagline: "894 goals",
        sort_order: 1,
      },
      {
        id: "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b3",
        debate_id: "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b1",
        name: "Bobby Orr",
        tagline: "The defenceman who changed hockey",
        sort_order: 2,
      },
    ],
  },
  {
    id: "b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1",
    slug: "ruth-vs-aaron",
    title: "Ruth vs Aaron",
    sport: "Baseball",
    contenders: [
      {
        id: "b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b2",
        debate_id: "b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1",
        name: "Babe Ruth",
        tagline: "714 home runs",
        sort_order: 1,
      },
      {
        id: "b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b3",
        debate_id: "b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b1",
        name: "Hank Aaron",
        tagline: "755 home runs",
        sort_order: 2,
      },
    ],
  },
  {
    id: "c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1",
    slug: "biles-vs-comaneci",
    title: "Biles vs Comaneci",
    sport: "Gymnastics",
    contenders: [
      {
        id: "c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c2",
        debate_id: "c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1",
        name: "Simone Biles",
        tagline: "23 world golds",
        sort_order: 1,
      },
      {
        id: "c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c3",
        debate_id: "c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1",
        name: "Nadia Comaneci",
        tagline: "The first perfect 10",
        sort_order: 2,
      },
    ],
  },
  {
    id: "c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1",
    slug: "djokovic-vs-nadal",
    title: "Djokovic vs Nadal",
    sport: "Tennis",
    contenders: [
      {
        id: "c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c2",
        debate_id: "c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1",
        name: "Novak Djokovic",
        tagline: "24 Grand Slams",
        sort_order: 1,
      },
      {
        id: "c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c3",
        debate_id: "c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c1",
        name: "Rafael Nadal",
        tagline: "14 French Opens",
        sort_order: 2,
      },
    ],
  },
  {
    id: "c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1",
    slug: "jackson-vs-prince",
    title: "Jackson vs Prince",
    sport: "Pop Music",
    contenders: [
      {
        id: "c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c2",
        debate_id: "c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1",
        name: "Michael Jackson",
        tagline: "King of Pop",
        sort_order: 1,
      },
      {
        id: "c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3",
        debate_id: "c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c1",
        name: "Prince",
        tagline: "Purple Rain",
        sort_order: 2,
      },
    ],
  },
  {
    id: "d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1",
    slug: "mayweather-vs-pacquiao",
    title: "Mayweather vs Pacquiao",
    sport: "Boxing",
    contenders: [
      {
        id: "d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d2",
        debate_id: "d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1",
        name: "Floyd Mayweather",
        tagline: "50-0, never beaten",
        sort_order: 1,
      },
      {
        id: "d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d3",
        debate_id: "d1d1d1d1-d1d1-4d1d-8d1d-d1d1d1d1d1d1",
        name: "Manny Pacquiao",
        tagline: "Champion in eight divisions",
        sort_order: 2,
      },
    ],
  },
  {
    id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1",
    slug: "verstappen-vs-senna",
    title: "Verstappen vs Senna",
    sport: "Formula 1",
    contenders: [
      {
        id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d2",
        debate_id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1",
        name: "Max Verstappen",
        tagline: "Four straight world titles",
        sort_order: 1,
      },
      {
        id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d3",
        debate_id: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d1",
        name: "Ayrton Senna",
        tagline: "Master of the rain",
        sort_order: 2,
      },
    ],
  },
  {
    id: "d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1",
    slug: "curry-vs-magic",
    title: "Curry vs Magic",
    sport: "Basketball",
    contenders: [
      {
        id: "d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d2",
        debate_id: "d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1",
        name: "Stephen Curry",
        tagline: "4 rings, changed the game",
        sort_order: 1,
      },
      {
        id: "d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d3",
        debate_id: "d3d3d3d3-d3d3-4d3d-8d3d-d3d3d3d3d3d1",
        name: "Magic Johnson",
        tagline: "5 rings, Showtime",
        sort_order: 2,
      },
    ],
  },
  {
    id: "e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1",
    slug: "kobe-vs-lebron",
    title: "Kobe vs LeBron",
    sport: "Basketball",
    contenders: [
      {
        id: "e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e2",
        debate_id: "e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1",
        name: "Kobe Bryant",
        tagline: "5 rings, Mamba Mentality",
        sort_order: 1,
      },
      {
        id: "e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e3",
        debate_id: "e1e1e1e1-e1e1-4e1e-8e1e-e1e1e1e1e1e1",
        name: "LeBron James",
        tagline: "All-time scoring leader, 4 rings",
        sort_order: 2,
      },
    ],
  },
  {
    id: "e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1",
    slug: "wilt-vs-russell",
    title: "Wilt vs Russell",
    sport: "Basketball",
    contenders: [
      {
        id: "e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e2",
        debate_id: "e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1",
        name: "Wilt Chamberlain",
        tagline: "100 points in one game",
        sort_order: 1,
      },
      {
        id: "e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e3",
        debate_id: "e2e2e2e2-e2e2-4e2e-8e2e-e2e2e2e2e2e1",
        name: "Bill Russell",
        tagline: "11 rings in 13 seasons",
        sort_order: 2,
      },
    ],
  },
  {
    id: "e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1",
    slug: "taurasi-vs-bird",
    title: "Taurasi vs Bird",
    sport: "Women's Basketball",
    contenders: [
      {
        id: "e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e2",
        debate_id: "e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1",
        name: "Diana Taurasi",
        tagline: "All-time leading scorer",
        sort_order: 1,
      },
      {
        id: "e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e3",
        debate_id: "e3e3e3e3-e3e3-4e3e-8e3e-e3e3e3e3e3e1",
        name: "Sue Bird",
        tagline: "4 titles, 5 Olympic golds",
        sort_order: 2,
      },
    ],
  },
];

/**
 * "Why A / Why B" for the 12 amp-up debates — two short paragraphs per
 * contender, written only from the lines in the amp-up brief. No new
 * stats are invented here. The 10 launch debates have no Why section;
 * the client renders this only when a slug is present below. Keyed by
 * slug so it works whether the debate came from the database or the
 * seed fallback above.
 */
export const DEBATE_WHY: Record<string, { a: string[]; b: string[] }> = {
  "phelps-vs-bolt": {
    a: [
      "Michael Phelps won 23 Olympic golds — the most decorated Olympian ever. No athlete in the history of the Games has stood on the top step that many times.",
      "The case for Phelps is not one race or one Games. It is a pile of gold so tall that nobody else in Olympic history is even in the same conversation.",
    ],
    b: [
      "Usain Bolt won 8 Olympic golds and ran faster than any man who ever lived. The fastest man alive is a title that needs no further argument.",
      "The case for Bolt is the spectacle: nobody made the fastest event in sport look that easy, and nobody turned a final into a coronation the way he did.",
    ],
  },
  "gretzky-vs-orr": {
    a: [
      "Wayne Gretzky scored 894 goals — The Great One, the most productive scorer hockey has ever seen. The record book reads like his biography.",
      "The case for Gretzky is the sheer distance between him and everyone else. He did not just lead the sport; he redefined what leading it looked like.",
    ],
    b: [
      "Bobby Orr was the defenceman who changed hockey forever. Before him, defencemen stayed home. After him, they ran the game.",
      "The case for Orr is revolution, not accumulation: he changed what the position was allowed to be, and every attacking defenceman since plays in the game he invented.",
    ],
  },
  "ruth-vs-aaron": {
    a: [
      "Babe Ruth hit 714 home runs and made baseball America's game. He was not just the best player of his era — he was the reason the sport became what it is.",
      "The case for Ruth is that he built the stage everyone else plays on. The home run as spectacle, the slugger as superstar: that was his invention.",
    ],
    b: [
      "Hank Aaron hit 755 home runs and held the record for 33 years. The home run king did it with a consistency nobody has matched.",
      "The case for Aaron is endurance: 33 years on top of the most famous record in American sport, earned one season at a time.",
    ],
  },
  "biles-vs-comaneci": {
    a: [
      "Simone Biles won 23 world golds, and has skills named after her. Gymnasts do not just chase her records — they perform moves that carry her name.",
      "The case for Biles is that the sport literally bears her signature. When the hardest skills in gymnastics are named after you, the debate is nearly over.",
    ],
    b: [
      "Nadia Comaneci scored the first perfect 10, at Montreal 1976. A score the sport had never seen before — perfection, given for the first time.",
      "The case for Comaneci is the moment: one routine that forced the whole sport to rewrite what perfection meant.",
    ],
  },
  "djokovic-vs-nadal": {
    a: [
      "Novak Djokovic won 24 Grand Slams and holds the weeks-at-No.1 record. More majors than anyone, and more time on top of the rankings than anyone.",
      "The case for Djokovic is the count: 24 Slams, the most ever, plus a reign at No. 1 that no rival has matched.",
    ],
    b: [
      "Rafael Nadal won 22 Grand Slams, including 14 French Opens — the King of Clay. No player has ever owned a single tournament the way Nadal owned Paris.",
      "The case for Nadal is dominance in its purest form: 14 titles at one Slam, a record that may never be touched.",
    ],
  },
  "jackson-vs-prince": {
    a: [
      "Michael Jackson was the King of Pop, and Thriller is the album that defined him. His music did not just top the charts — it rewrote them.",
      "The case for Jackson is scale: nobody reached more people, and nobody's peak burned brighter.",
    ],
    b: [
      "Prince was the one-man band behind Purple Rain — writing, playing, producing, and performing it all himself. A genius who refused to be only one thing.",
      "The case for Prince is range: he did everything, at the highest level, and made it look like the easiest thing in the world.",
    ],
  },
  "mayweather-vs-pacquiao": {
    a: [
      "Floyd Mayweather finished 50-0, never beaten. Fifty fights, fifty wins, and nobody ever solved him.",
      "The case for Mayweather is the zero. In a sport where everyone loses eventually, he never did.",
    ],
    b: [
      "Manny Pacquiao won world titles in eight divisions — a feat no other boxer has matched. He climbed weight classes the way other fighters climb one.",
      "The case for Pacquiao is the climb: eight divisions, one fighter, and a career that refused to stay in one place.",
    ],
  },
  "verstappen-vs-senna": {
    a: [
      "Max Verstappen won four straight world titles, a run of dominance that put him among the greats. The modern benchmark in Formula 1.",
      "The case for Verstappen is the streak: four in a row, against the deepest grid the sport has ever had.",
    ],
    b: [
      "Ayrton Senna won three titles and was the master of the rain — the driver everyone else measured themselves against in the wet. His qualifying laps are still the stuff of legend.",
      "The case for Senna is the mystique: three titles, and a reputation for brilliance in the hardest conditions that no driver since has matched.",
    ],
  },
  "curry-vs-magic": {
    a: [
      "Stephen Curry changed the geometry of basketball and won 4 rings. He moved the whole sport twenty feet further from the basket and made the three-pointer its centre of gravity.",
      "The case for Curry is the revolution: the game every team plays now is the game he invented.",
    ],
    b: [
      "Magic Johnson won 5 rings and ran Showtime — the fastest, flashiest basketball ever played, with the biggest smile in the sport. He made the pass the main event.",
      "The case for Magic is joy: five rings, and a style of play that turned basketball into theatre.",
    ],
  },
  "kobe-vs-lebron": {
    a: [
      "Kobe Bryant won 5 rings with the Mamba Mentality — an obsession with the work that turned him into the closest thing to Jordan the league has seen since. He demanded greatness of himself first.",
      "The case for Kobe is the mentality: five rings earned the hard way, and an approach to the game that became a philosophy.",
    ],
    b: [
      "LeBron James is the all-time scoring leader with 4 rings. No one has ever combined that much production with that much staying power.",
      "The case for LeBron is the mountain: the most points ever scored, across a career longer than anyone thought possible.",
    ],
  },
  "wilt-vs-russell": {
    a: [
      "Wilt Chamberlain scored 100 points in a single game — a record so absurd that it still stands alone. He was a force of nature in a league that had never seen one.",
      "The case for Wilt is the impossible: a 100-point game, and numbers that still look like typos.",
    ],
    b: [
      "Bill Russell won 11 rings in 13 seasons. Eleven championships in thirteen years — the greatest winning run in team sports.",
      "The case for Russell is the count: nobody in any sport has won that much, that fast, ever again.",
    ],
  },
  "taurasi-vs-bird": {
    a: [
      "Diana Taurasi is the all-time leading scorer in women's professional basketball. Nobody has put the ball through the hoop more often, at the highest level, for longer.",
      "The case for Taurasi is the record: the most points ever, by a player who never stopped being the one you had to stop.",
    ],
    b: [
      "Sue Bird won 4 titles and 5 Olympic golds — the floor general of a generation, and the steadiest winner the women's game has produced.",
      "The case for Bird is the winning: four titles, five Olympic golds, and a career spent making everyone around her better.",
    ],
  },
};

/** Initials for the typographic contender cards (no athlete photos in v1). */
export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

/**
 * Championship Arena filter pills. Every debate's sport maps to one
 * pill; sports outside the five pills (American Football, Golf, Pop
 * Music, Olympics, Hockey, Baseball, Gymnastics) are "Other" and only
 * show under All. The pill labels are the plan's exact set.
 */
export type SportFilter = "All" | "Football" | "Basketball" | "Tennis" | "F1" | "Combat";

export const SPORT_FILTERS: SportFilter[] = [
  "All",
  "Football",
  "Basketball",
  "Tennis",
  "F1",
  "Combat",
];

export function sportCategory(sport: string): Exclude<SportFilter, "All"> | "Other" {
  if (sport === "Football") return "Football";
  if (sport === "Basketball" || sport === "Women's Basketball") return "Basketball";
  if (sport === "Tennis" || sport === "Women's Tennis") return "Tennis";
  if (sport === "Formula 1") return "F1";
  if (sport === "Boxing") return "Combat";
  return "Other";
}

/** Micro-icon per filter pill (and per debate card sport tag). */
export function sportIcon(filter: SportFilter | "Other"): string {
  switch (filter) {
    case "Football":
      return "⚽";
    case "Basketball":
      return "🏀";
    case "Tennis":
      return "🎾";
    case "F1":
      return "🏎️";
    case "Combat":
      return "🥊";
    default:
      return "🏆";
  }
}

/** Last name (or the single name) — the short form used in bars and flairs. */
export function shortName(name: string): string {
  return name.split(" ").pop() ?? name;
}

export function debateBySlug(slug: string): Debate | undefined {
  return SEED_DEBATES.find((d) => d.slug === slug);
}
