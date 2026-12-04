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
      id: 'coder', name: 'The Coder', short: 'Coding', emoji: '💻',
      course: "B.Sc in Computer Science & Game Development",
      line: 'You write the code that makes games work.',
      hoodie: 0x2db7f5, prop: 'laptop', bonus: 'bugs', bonusLabel: 'Year 2 · Code It',
    },
    {
      id: 'artist', name: 'The Artist', short: 'Drawing', emoji: '🎨',
      course: "B.A (Hons) in Game Art & Design",
      line: 'You draw the characters and worlds in games.',
      hoodie: 0xffb703, prop: 'brush', bonus: 'stack', bonusLabel: 'Year 3 · Build the World',
    },
    {
      id: 'xr', name: 'The VR Maker', short: 'VR games', emoji: '🥽',
      course: "B.A (Hons) in Augmented Reality & Virtual Reality",
      line: 'You build games people play inside a VR headset.',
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

  // ---- Year 1 · Money quiz (MORE or LESS) ----------------------------
  // q = the question, short and plain. `show` = what the tower label says.
  // Sources: Newzoo (games), Gower Street (movies), IFPI (music),
  // ConcernedApe press site (Stardew Valley), Lumikai 2025 (India gamers).
  market: [
    {
      q: 'Video games earned <b>$202 billion</b> last year. Did movies earn more or less?',
      known: { name: 'Games', value: 201.6, show: '$202B' },
      hidden: { name: 'Movies', value: 33.6, show: '$34B' },
      answer: 'less',
      reveal: 'Movies earned $34 billion. Games earned 6 times more! 🤯',
    },
    {
      q: 'And music? Did all the music in the world earn more or less than games?',
      known: { name: 'Games', value: 201.6, show: '$202B' },
      hidden: { name: 'Music', value: 31.7, show: '$32B' },
      answer: 'less',
      reveal: 'Music earned $32 billion. Games win again! 🎮',
    },
    {
      q: 'One person made the game <b>Stardew Valley</b> alone. Did it sell more or less than 10 million copies?',
      known: { name: '10 million', value: 10, show: '10M' },
      hidden: { name: 'Stardew', value: 41, show: '41M' },
      answer: 'more',
      reveal: 'It sold 41 million copies. Made by just one person! 💡',
    },
    {
      q: 'The USA has 340 million people. Does India have more or less <b>gamers</b> than that?',
      known: { name: 'USA people', value: 340, show: '340M' },
      hidden: { name: 'India gamers', value: 555, show: '555M' },
      answer: 'more',
      reveal: 'India has 555 million gamers. They need Indian game makers! 🇮🇳',
    },
  ],
  marketWrap: {
    title: 'Games earn more than movies and music put together. 💰',
    note: 'Somebody has to make all these games. Why not you?',
    src: 'Numbers: Newzoo, Gower Street, IFPI, Lumikai (2025)',
  },

  // ---- The journey: every game needs these people ---------------------
  // Each chapter: the role, why a game needs it, the task, and the skills
  // the student will learn at Backstage Pass (shown on "Skill unlocked").
  chapters: [
    { id: 'design', role: 'Game Designer', emoji: '🎯', need: 'Every game needs a designer', what: 'Designers plan the levels, the rules and the fun.', task: 'Build your level: tap to drop each block.', skill: 'Game Design', learn: ['Game ideas and rules', 'Level design', 'Making games fun to play'] },
    { id: 'art', role: 'Game Artist', emoji: '🎨', need: 'Every game needs an artist', what: 'Artists create how everything in the game looks.', task: 'Paint the hero of your game.', skill: 'Game Art', learn: ['Drawing, on paper and digital', '3D models and textures', 'Animation'] },
    { id: 'code', role: 'Game Programmer', emoji: '💻', need: 'Every game needs a programmer', what: 'Programmers write the code that makes it all work.', task: 'Tap the bugs 🐞 to fix your game.<br>Don\'t tap the green ✅.', skill: 'Programming', learn: ['Coding and computer science', 'Game engines like Unity', 'Finding and fixing bugs'] },
    { id: 'test', role: 'Game Tester', emoji: '🎮', need: 'Every game needs testing', what: 'Now play your own game before the world does.', task: 'Swipe left or right.<br>Grab the ⭐ and dodge the bugs.', skill: 'Playtesting & Teamwork', learn: ['Testing games with players', 'Working with artists and coders', 'Making your game better'] },
    { id: 'launch', role: 'Launch Day', emoji: '🚀', need: 'Every game needs a launch', what: 'Time to release your game to the world.', task: 'Tap as fast as you can to launch!', skill: 'Publishing', learn: ['Releasing real games', 'Building your portfolio', '100% placement support'] },
  ],
  // ---- Launch Day · how big the games business is (shown on the store page) ----
  industry: {
    title: 'Games earn more than movies and music put together 💰',
    bars: [
      { name: 'Games', value: 201.6, show: '$202B' },
      { name: 'Movies', value: 33.6, show: '$34B' },
      { name: 'Music', value: 31.7, show: '$32B' },
    ],
    src: 'Yearly sales, 2025 · Newzoo, Gower Street, IFPI',
  },
  promise: "You'll learn it hands-on at Backstage Pass, from mentors with 10+ years in the games industry.",

  // ---- Year 4 · Two paths (edit freely) -------------------------------
  compare: [
    { other: 'Learn from books', bsp: 'Learn from game industry experts' },
    { other: 'Finish with marks', bsp: 'Finish with your own games' },
    { other: 'Find a job alone', bsp: '100% placement support' },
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
