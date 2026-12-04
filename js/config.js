// ============================================================
//  PLAYER → MAKER  ·  admin settings
//  Everything the admissions team may want to change lives here.
// ============================================================

export const CONFIG = {
  // ---- Where student sign-ups go -----------------------------------
  // Paste the Google Apps Script "Web app" URL here (see README.md).
  // Left blank, sign-ups are only kept on the student's own phone.
  sheetUrl: '',

  // ---- Contact ------------------------------------------------------
  college: 'Backstage Pass Institute of Gaming',
  shortName: 'Backstage Pass',
  whatsapp: '918977945705',            // digits only, with country code
  phone: '+918008002795',
  phoneLabel: '+91 80080 02795',
  applyUrl: 'https://www.backstagepass.co.in/Application-form/',
  siteUrl: 'https://www.backstagepass.co.in/',
  intake: 'Admissions 2027',

  // The public link of this game, used in "challenge a friend".
  // Blank = whatever address the student opened.
  shareUrl: 'https://queenajeers.github.io/player-to-maker/',

  // ₹ per US$ used to show rupee figures next to dollar figures.
  inrPerUsd: 88,

  // ---- Headline numbers (from backstagepass.co.in) -------------------
  stats: [
    { n: '2010', l: 'Founded' },
    { n: '1,500+', l: 'Alumni' },
    { n: '30+', l: 'Awards' },
    { n: '100%', l: 'Placement support' },
  ],

  // ---- The three playable roles = the three bachelor's programs ------
  roles: [
    {
      id: 'coder', name: 'The Coder', emoji: '💻',
      course: "B.Sc in Computer Science & Game Development",
      line: 'Write the code that makes worlds move.',
      hoodie: 0x2db7f5, prop: 'laptop', bonus: 'bugs', bonusLabel: 'Year 2 · Code It',
    },
    {
      id: 'artist', name: 'The Artist', emoji: '🎨',
      course: "B.A (Hons) in Game Art & Design",
      line: 'Draw the worlds players fall in love with.',
      hoodie: 0xffb703, prop: 'brush', bonus: 'stack', bonusLabel: 'Year 3 · Build the World',
    },
    {
      id: 'xr', name: 'The Reality Hacker', emoji: '🥽',
      course: "B.A (Hons) in Augmented Reality & Virtual Reality",
      line: 'Build games you can step inside.',
      hoodie: 0x9b5cff, prop: 'vr', bonusLabel: 'Year 4 · Choose Your Path', bonus: 'run',
    },
  ],

  // ---- Course list in the sign-up form --------------------------------
  courses: [
    "B.Sc in Computer Science & Game Development (4 yrs)",
    "B.A (Hons) in Game Art & Design (4 yrs)",
    "B.A (Hons) in Augmented Reality & Virtual Reality (4 yrs)",
    "Master's in Game Technology (2 yrs)",
    "Master's in 3D Game Art & Game Design (2 yrs)",
    "Diploma / Advanced Diploma",
    "Not sure yet: help me choose",
  ],
  qualifications: ['10th Pass', '12th Pursuing', '12th Pass', 'Undergraduate', 'Graduate', 'Others'],

  // ---- Year 1 · The Big Money (higher or lower) -----------------------
  // value is in the unit shown; money values are US$ billions.
  market: [
    {
      known: { label: 'Video games', sub: 'worldwide · 2025', value: 201.6, money: true },
      hidden: { label: 'Movie tickets', sub: 'every cinema on Earth · 2025', value: 33.6, money: true },
      answer: 'lower',
      fact: 'Games earned about 6× more than every movie ticket sold on the planet.',
      src: 'Newzoo · Gower Street',
    },
    {
      known: { label: 'Video games', sub: 'worldwide · 2025', value: 201.6, money: true },
      hidden: { label: 'All recorded music', sub: 'streaming, vinyl, CDs · 2025', value: 31.7, money: true },
      answer: 'lower',
      fact: 'All the music in the world earned about one sixth of what games did.',
      src: 'Newzoo · IFPI',
    },
    {
      known: { label: 'Movies + music', sub: 'put together · 2025', value: 65.3, money: true },
      hidden: { label: 'Mobile games', sub: 'just the games on phones · 2025', value: 113.3, money: true },
      answer: 'higher',
      fact: 'Just the games on phones beat movies and music combined.',
      src: 'Newzoo',
    },
    {
      known: { label: 'A big hit', sub: 'copies sold', value: 10, unit: 'M' },
      hidden: { label: 'Stardew Valley', sub: 'made by ONE developer', value: 41, unit: 'M' },
      answer: 'higher',
      fact: 'One person made it, and it sold 41 million copies by the end of 2024. Skills beat budgets.',
      src: 'ConcernedApe press site',
    },
    {
      known: { label: 'People in the USA', sub: 'whole country', value: 340, unit: 'M' },
      hidden: { label: 'Gamers in India', sub: '2025', value: 555, unit: 'M' },
      answer: 'higher',
      fact: 'India has one of the biggest player bases on Earth, and it needs Indian game makers.',
      src: 'Lumikai 2025',
    },
  ],
  marketWrap: {
    title: 'Games are bigger than movies + music. About 3× bigger.',
    lines: [
      ['$201.6B', 'Global games, 2025 (≈ ₹17 lakh crore)'],
      ['$234B', 'Where it is heading by 2028'],
      ['+17%', "India's video-game market growth in 2025"],
    ],
    note: 'Someone has to build all those games. Why not you?',
    src: 'Newzoo, Gower Street, IFPI, Lumikai',
  },

  // ---- Year 4 · Two paths (edit freely) -------------------------------
  compare: [
    { k: 'Focus', other: 'Games are one subject among many', bsp: '100% games, since 2010' },
    { k: 'Teachers', other: 'Mostly academic faculty', bsp: 'Industry veterans with 10+ years in games' },
    { k: 'Learning', other: 'Theory first, exams first', bsp: 'Hands-on, built like real studio projects' },
    { k: 'Portfolio', other: 'Up to you to build', bsp: 'Built into the course, plus our accelerator program' },
    { k: 'Your game', other: 'A final-year project, if any', bsp: 'Student games that win: IGDC Student Game of the Year 2019 · 2023 · 2025' },
    { k: 'Careers', other: 'Few game studios on campus', bsp: '100% placement support · alumni at EA Sports, Product Madness, Sumo Digital' },
  ],

  // ---- Launch Day · real proof -----------------------------------------
  studentGames: [
    { t: 'Slunkey', e: '🐒' }, { t: 'Gravitality', e: '🪐' }, { t: 'Byte the Cyber Dog', e: '🐕' },
    { t: 'Battle Mayhem', e: '⚔️' }, { t: 'Chaos Reborn', e: '🔥' }, { t: 'Stellar Wings', e: '🚀' },
    { t: 'Lost Souls: The Console Rift', e: '👻' }, { t: 'WobbleGobble', e: '🍮' },
  ],
  awards: [
    'IGDC Student Game of the Year · 2019, 2023, 2025',
    'GEM Award 2025 · Best Hyper Casual Game',
    'GEM Award 2026 · Best Student Developed Game',
    'IGDC 2026 · Web Game of the Year, runner-up',
    'Times Education Excellence Award · 2019 to 2024',
  ],
  alumni: [
    { n: 'Anshul Soni', r: 'Software Engineer, EA Sports, Seattle' },
    { n: 'Sushil George', r: 'Software Development Lead, Product Madness, London' },
    { n: 'Joseph Kalathil', r: 'Backend Platform Engineer, Hacksaw Studios, Sweden' },
    { n: 'Jithin Peter', r: 'Sr. Game Programmer, Sumo Digital' },
    { n: 'Asar Dhandala', r: 'Started Seven Summits Studio while still a student, now in London' },
  ],
};
