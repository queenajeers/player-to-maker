# PLAYER → MAKER · Admissions game for Backstage Pass

**Play it:** https://queenajeers.github.io/player-to-maker/

A 3-minute 3D web game, made for phones, that students open from a link. It plays out their journey at Backstage Pass:
pick the game they want to make, meet the team every game needs, then do each job themselves. After every job a
**Skill unlocked** card shows what they will really learn here. At the end they claim a personalised **Backstage Pass**.

## What students play

| Step | What happens | What it teaches |
|---|---|---|
| What game do you want to make? | Pick a genre, roll a name. A 3D game box shows it live | They now *own* a game, which keeps them playing |
| Every game needs a team | Designer, Artist, Programmer and Tester pop in | Making games is teamwork, and Backstage Pass teaches every job |
| 1 · Designer 🎯 | One-tap tower stacker: build your level | Skill unlocked: Game Design (game ideas, level design, fun) |
| 2 · Artist 🎨 | Paint your hero: top, hair, skin, pants, shoes, item. That hero stars in every later step | Skill unlocked: Game Art (drawing, 3D models, animation) |
| 3 · Programmer 💻 | Tap the bugs, don't tap the green ticks (25 s) | Skill unlocked: Programming (coding, Unity, fixing bugs) |
| 4 · Tester 🎮 | 3-lane runner through your own game: grab stars, dodge bugs | Skill unlocked: Playtesting & Teamwork |
| 5 · Launch 🚀 | Tap to build hype, rocket launch, store page with downloads and ₹ earned, plus **games vs movies vs music** bars | Then the real proof: 8 student games, Student Game of the Year 3 times, alumni at EA Sports, Product Madness, Sumo Digital. Skill unlocked: Publishing |
| Why Backstage Pass? | Other courses vs Backstage Pass, 3 rows | Learn from experts, finish with your own games, 100% placement support |
| Results | Score, rank, 5 skill badges, "challenge a friend" | Replay to beat the score |
| Claim your pass | A 3D lanyard pass with their name, filled in live as they type, plus the form | Lead goes to your Google Sheet; buttons for WhatsApp, Call, Apply |

Every word on these screens is in `chapters`, `promise`, `industry` and `compare` in [js/config.js](js/config.js).

**The form asks for:** name, WhatsApp number, city, what they study now, what they loved most (Design / Art / Coding / VR,
which fills in the matching course), course,
"Do you want to join?" (Just looking / Maybe / Yes, I want to join!), and consent to be contacted.
It also records score, rank, the role they loved (shown on their pass), play time, how many times they played, and who referred them.

---

## 1 · Connect the Google Sheet (10 minutes, once)

Leads only reach you once this is done. Until then, they are only stored on the student's own phone.

1. Create a new Google Sheet (e.g. "PLAYER → MAKER leads") with the admissions team's Google account.
2. **Extensions → Apps Script**. Delete what's there, paste everything from [google-sheet/Code.gs](google-sheet/Code.gs), and click **Save**.
3. Optional: put an email address in `NOTIFY_EMAIL` to get an email for every student who answers "Yes, I want to join!".
4. **Deploy → New deployment →** gear icon **→ Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, allow the permissions, and copy the **Web app URL** (it ends in `/exec`).
5. Open [js/config.js](js/config.js) and paste that URL into `sheetUrl: ''`.
6. Open the Web app URL in a browser: it should say *"lead collector is running"*.

The sheet fills two tabs on its own: **Leads** (one row per student) and **Plays** (anonymous counts:
`start`, `finish`, `form_open`). Comparing the tabs shows how many people played, finished and signed up.

> If you change Code.gs later, use **Deploy → Manage deployments → Edit → New version**, so the URL stays the same.

## 2 · Put it online

It is live on GitHub Pages at https://queenajeers.github.io/player-to-maker/ and every push to `main` updates it within a minute or two.
The game is a plain folder of files with no build step, so any other static host works too:

- **Netlify Drop** (fastest): open app.netlify.com/drop and drag the `backstage-pass-game` folder in. You get a link in seconds.
- **Your own website**: upload the folder, e.g. to `backstagepass.co.in/play/`.
- GitHub Pages, Firebase Hosting, Vercel and similar hosts also work.

Then put the final public link into `shareUrl` in [js/config.js](js/config.js), so "Challenge a friend" shares the right address.

## 3 · Share it and track where students come from

Add a tag to the link for each place you post it. The tag lands in the sheet's `utm_source` column:

```
https://YOUR-LINK/?utm_source=instagram
https://YOUR-LINK/?utm_source=whatsapp&utm_campaign=school_visits
https://YOUR-LINK/?utm_source=qr_poster&utm_medium=print
```

Every player gets a code (the **Player code** column). When they tap *Challenge a friend*, the friend's link carries that code,
and the friend's row shows it under **Referred by**. That way you can see which students bring in other students.

## 4 · Change the content

Everything the team may want to edit is in [js/config.js](js/config.js): contact number, WhatsApp, apply link, intake,
course list, the journey steps and their "you'll learn" lists, the industry numbers, the comparison table, student games, awards and alumni.
Please double-check the **comparison table** wording before launch. The Backstage Pass column comes from the website;
the "general degree" column is a generic description.

## 5 · Test it

Open the game on a phone, play to the end, and claim a pass with test details. A new row should appear in **Leads**.
Delete the test row afterwards.

To jump straight to one level while testing, add `?dev=` and a number to the link: `?dev=0` designer · `?dev=1` artist · `?dev=2` programmer · `?dev=3` tester · `?dev=4` launch.
Leads sent from `?dev=` play-throughs still go to the sheet.

On a computer, the game must be served over http, not opened as a file:

```bash
cd backstage-pass-game && python3 -m http.server 8790
```

Then open http://localhost:8790.

## Privacy

Many players will be under 18. The form asks for consent before anything is sent, and the parent's number is optional.
Share the sheet only with the admissions team, and delete leads you no longer need.

## Sources for the numbers

- Global games 2025: **$201.6B**, mobile **$113.3B**, about **$234B by 2028**: Newzoo ([GamesBeat](https://gamesbeat.com/business/global-games-revenue-breached-200b-in-2025-newzoo/), [PocketGamer.biz](https://www.pocketgamer.biz/global-games-revenue-surpasses-200bn-for-the-first-time-mobile-generates-113bn/))
- Global box office 2025: **$33.6B**: [Gower Street Analytics](https://gower.st/articles/tag/end-of-year/)
- Recorded music 2025: **$31.7B**: [IFPI Global Music Report 2026](https://www.ifpi.org/global-music-report-2026-global-recorded-music-revenues-grow-6-4-as-record-companies-drive-innovation/)
- Stardew Valley: **41M copies by Dec 2024**, one developer: [Game Developer](https://gamedeveloper.com/business/stardew-valley-sales-grew-to-over-41-million-by-2024-s-end)
- India: **555M gamers**, video-game market **+17%** in 2025: Lumikai ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/lumikai-india-gaming-market-1-5-billion-rmg-ban-2025))
- Backstage Pass facts (programs, 1,500+ alumni, 30+ awards, 100% placement support, IGDC/GEM awards, student games, alumni): backstagepass.co.in
- ₹ figures use ₹88 per US$ (`inrPerUsd` in config.js).
