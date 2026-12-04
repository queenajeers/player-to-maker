# PLAYER → MAKER · Admissions game for Backstage Pass

**Play it:** https://queenajeers.github.io/player-to-maker/

A 3-minute 3D web game, made for phones, that students open from a link. They "live" 4 years at Backstage Pass,
build their own game, launch it, and at the end claim a personalised **Backstage Pass** by leaving their details.

## What students play

| Step | What happens | What it teaches |
|---|---|---|
| Who are you? | Pick Coder, Artist or Reality Hacker (= your 3 bachelor's programs) | Which course fits them. Their pick pre-fills the course in the form. |
| Name your game | Pick a genre, roll a name. A 3D game box shows it live | They now *own* a game, which keeps them playing |
| Year 1 · The Big Money | Higher-or-lower with 3D coin towers | Games ($201.6B) beat movies + music combined, about 3×. India has 555M gamers |
| Year 2 · Code It | Tap the bugs, don't tap the features (25 s) | Hands-on learning, industry mentors |
| Year 3 · Build the World | One-tap tower stacker with the game's name on it | Artists and coders build together, like a studio |
| Year 4 · Choose Your Path | 3-lane runner: grab mentors, game jams, portfolio; dodge "Theory only" walls | Ends on the **General degree vs Backstage Pass** comparison |
| Launch Day | Tap to build hype, rocket launch, store page with downloads and ₹ revenue | Then the real proof: 8 student games, IGDC/GEM awards, alumni at EA, Product Madness, Sumo Digital |
| Results | Score, rank, stars per year, "challenge a friend" | Replay to beat the score |
| Claim your pass | A 3D lanyard pass with their name, filled in live as they type, plus the form | Lead goes to your Google Sheet; buttons for WhatsApp, Call, Apply |

**The form asks for:** name, mobile (WhatsApp), email (optional), city, what they study now, course, how interested they are
(5 levels from "Just curious" to "Ready to apply"), when they want to join, parent's mobile (optional), and consent to be contacted.
It also records score, rank, role, play time, how many times they played, and who referred them.

---

## 1 · Connect the Google Sheet (10 minutes, once)

Leads only reach you once this is done. Until then, they are only stored on the student's own phone.

1. Create a new Google Sheet (e.g. "PLAYER → MAKER leads") with the admissions team's Google account.
2. **Extensions → Apps Script**. Delete what's there, paste everything from [google-sheet/Code.gs](google-sheet/Code.gs), and click **Save**.
3. Optional: put an email address in `NOTIFY_EMAIL` to get an email for every hot lead (interest 4 or 5).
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
course list, the quiz numbers, the comparison table, student games, awards and alumni.
Please double-check the **comparison table** wording before launch. The Backstage Pass column comes from the website;
the "general degree" column is a generic description.

## 5 · Test it

Open the game on a phone, play to the end, and claim a pass with test details. A new row should appear in **Leads**.
Delete the test row afterwards.

To jump straight to one level while testing, add `?dev=` and a number to the link: `?dev=0` money quiz · `?dev=1` bugs · `?dev=2` stacker · `?dev=3` runner · `?dev=4` launch.
Leads sent from `?dev=` play-throughs still go to the sheet.

On a computer, the game must be served over http, not opened as a file:

```bash
cd backstage-pass-game && python3 -m http.server 8790
```

Then open http://localhost:8790.

## Privacy

Many players will be under 18. The form asks for consent before anything is sent, and the parent's number is optional.
Share the sheet only with the admissions team, and delete leads you no longer need.

## Sources for the numbers in Year 1

- Global games 2025: **$201.6B**, mobile **$113.3B**, about **$234B by 2028**: Newzoo ([GamesBeat](https://gamesbeat.com/business/global-games-revenue-breached-200b-in-2025-newzoo/), [PocketGamer.biz](https://www.pocketgamer.biz/global-games-revenue-surpasses-200bn-for-the-first-time-mobile-generates-113bn/))
- Global box office 2025: **$33.6B**: [Gower Street Analytics](https://gower.st/articles/tag/end-of-year/)
- Recorded music 2025: **$31.7B**: [IFPI Global Music Report 2026](https://www.ifpi.org/global-music-report-2026-global-recorded-music-revenues-grow-6-4-as-record-companies-drive-innovation/)
- Stardew Valley: **41M copies by Dec 2024**, one developer: [Game Developer](https://gamedeveloper.com/business/stardew-valley-sales-grew-to-over-41-million-by-2024-s-end)
- India: **555M gamers**, video-game market **+17%** in 2025: Lumikai ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/lumikai-india-gaming-market-1-5-billion-rmg-ban-2025))
- Backstage Pass facts (programs, 1,500+ alumni, 30+ awards, 100% placement support, IGDC/GEM awards, student games, alumni): backstagepass.co.in
- ₹ figures use ₹88 per US$ (`inrPerUsd` in config.js).
