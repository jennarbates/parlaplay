# Relaunch review

Mon Dec 7, 2026. Taking stock three and a half weeks after the planned Nov 13 launch. The goal now is real players, then money. No app code was changed for this review.

## The short version

**The game is built and works. The launch never happened.** `parlaplay.games` has no DNS record, so it doesn't load at all. `chie.parlaplay.games` still serves the old, Italian-only Chi è?. The merged site (picker, both games, workbook, sign-in) exists only on the hand-deployed playtest Worker. Nobody has played it except me, because nobody can find it.

So the next step isn't more building. It's the launch hour from [the runbook](../launch-runbook.md), made smaller because there are no players to protect, then a few people playing it.

```mermaid
flowchart LR
    A["Today<br/>works on the playtest Worker only"] --> B["1. Put it on<br/>parlaplay.games"]
    B --> C["2. Sign-in email<br/>from parlaplay"]
    C --> D["3. Analytics and<br/>link previews"]
    D --> E["4. Three playtests,<br/>fix must-fixes"]
    E --> F["5. First posts<br/>(see 'First players')"]
    F --> G["6. Try one way<br/>to make money"]
```

## What works today

Checked on the playtest Worker (`parlaplay-playtest.jennaraquelbates.workers.dev`) in a 375 × 812 phone window. That build includes the Nov 19 zoom button, so it's close to `main`.

| Thing | Works? | Notes |
|---|---|---|
| Home page (`/`) on a phone | Yes | "Choose a game": Italian with Chi è? and Chi è stato? (Coming soon), Chinese with 谁？. Fits without scrolling |
| Chi è? guest round, Level 1 | Yes | Asked a question, answered the CPU, guessed, got the round end with the question log. No console errors |
| 谁？ guest round | Starts | Board, pinyin and 他/她 switch load. I didn't play it to the end |
| Workbook (`/quaderno/`) | Yes | Loads, Chapter 1 onward |
| Unknown page | Yes | Styled "Page not found" with a way home |
| Privacy note | Yes | Live at `/privacy` |
| CI on `main` | Green | Typecheck, lint, Vitest, Playwright |
| Desktop layouts, sign-in, sync | Not checked | Sign-in on the playtest build uses staging Supabase |

## What's broken

| # | Problem | Why it matters |
|---|---|---|
| 1 | `parlaplay.games` doesn't resolve (no DNS record for the root or `www`) | It's the address in the README and every post you'd make. Visitors get "site can't be reached" |
| 2 | `chie.parlaplay.games` serves the old Chi è?: no picker, no Chinese, no workbook | `wrangler.jsonc` still names the `italian` Worker and `chie.parlaplay.games` (the launch-hour switch in PLAY-051 was never made) |
| 3 | On `chie.`, any unknown path (`/languages`, `/zh`, `/quaderno/`) shows a bare "Unexpected Application Error! 404 Not Found" | Looks broken to anyone following an old link. Goes away once `chie.` redirects |
| 4 | Merging to `main` deploys nowhere automatically | Workers Builds isn't connected to this repo (no Cloudflare check on PRs). The playtest Worker is deployed by hand |
| 5 | The sign-in email still needs the SES identity and sender for `parlaplay.games` | The template is in the repo (PLAY-031), but without the sender, sign-in on production won't come from `hello@parlaplay.games` |
| 6 | No way to tell if anyone visits | The privacy note says "no analytics and no trackers", which is good for trust, but marketing blind isn't. A cookieless counter fixes it (below) |
| 7 | No description or preview image for shared links | `index.html` has only a `<title>`. A link posted to Reddit or WhatsApp shows a bare "parlaplay" |

Smaller things, not blockers:

- The platform spec is still marked "v0.3 draft". Sprint reviews for Sprints 1 to 5 were never written, so this file stands in for them.
- No git tags exist. `chie-launch` (PLAY-009) was never made, but the Italian code is already in `src/languages/it/`, so it no longer matters.
- Issue #146 and a commit message say "Guess Who". The spec's own rule is never to use Hasbro titles in public, and this repo is public.
- The three `backup/pre-repair-2026-11-21*` branches hold 10 workbook PDFs and old PR drafts in a public repo.

## What's left before marketing, in order

Each step is small. Steps 1 and 2 are the runbook's launch hour without the parts that protected existing players, since there aren't any.

| # | Step | Issues | Size |
|---|---|---|---|
| 1 | Back up production, apply migration 1 and the workbook migration to production, point `wrangler.jsonc` at `parlaplay.games`, deploy, and add the `www`, `shei.` and `chie.` 301 redirects | #62, #63, #64 | Half a day |
| 2 | Create the SES identity, turn on the `hello@parlaplay.games` sender, and sign in on a real iPhone and Android phone | #13, #64, #65 | 1 to 2 hours, plus DNS wait |
| 3 | Connect Workers Builds so `main` deploys and PRs get staging previews | #26 (covers #44) | 1 hour |
| 4 | Add Cloudflare Web Analytics (cookieless, no personal data), update the privacy note to say so, and add a description and preview image to `index.html` | new card | 1 to 2 hours |
| 5 | Three 30-minute playtests with the kit in [playtest.md](../playtest.md) (two Chinese learners, one Italian), on a phone and a laptop, then fix only the must-fixes | #53, #54, #55 | A few evenings |
| 6 | A week after launch: migration 2 and archiving the old repos | #66, #67 | 30 minutes |

**Decision for you on step 1:** the handoff page (#63, spec 5.3) carries old Chi è? guests' progress over. With no players, a plain redirect from `chie.` is enough, and the handoff can be skipped. That would be a new entry in the decision log.

## The 28 open issues

**Finish 9, fold 5 into those, close 12, leave 2 for later.** The 12 epics close once their cards do.

| Issue | Card | What it is | Do |
|---|---|---|---|
| #13 | PLAY-002 | SES identity for parlaplay.games | **Finish** (step 2) |
| #26 | PLAY-014 | CI and Workers Builds | **Finish** (step 3). CI is done |
| #53 | PLAY-041 | Run the playtests | **Finish** (step 5). The findings log is empty, so none ran |
| #54 | PLAY-042 | Triage findings | **Finish** (step 5) |
| #55 | PLAY-043 | Fix the first must-fixes | **Finish** (step 5) |
| #62 | PLAY-050 | Migration 1 on production | **Finish** (step 1) |
| #63 | PLAY-051 | Deploy parlaplay.games and the handoff | **Finish** (step 1), maybe without the handoff |
| #64 | PLAY-052 | Redirects and the parlaplay sender | **Finish** (steps 1 and 2) |
| #65 | PLAY-053 | Verify on real phones | **Finish** (step 2) |
| #43 | PLAY-031 | Sign-in email to parlaplay | Fold into #13 and #64. The template part is merged |
| #44 | PLAY-032 | Previews on staging | Fold into #26 |
| #51 | PLAY-039 | Accessibility and real-device pass | Fold into #65. Touch targets and axe checks are merged |
| #56 | PLAY-044 | Fix the remaining must-fixes | Fold into #55 |
| #57 | PLAY-045 | Retest fixes on phones | Fold into #65 |
| #15 | PLAY-003 | Owner review of the spec | Close: the site is built from it |
| #16 | PLAY-004 | Find a developer reviewer | Close: same |
| #19 | PLAY-007 | Fold in reviews, tag spec v1 | Close: same |
| #20 | PLAY-008 | Verify vendor facts | Close: the vendors are in use |
| #18 | PLAY-006 | Measure the handoff fragment | Close: the handoff is built and tested, and no guests need it |
| #21 | PLAY-009 | Tag `chie-launch` | Close: the code is already here |
| #22 | PLAY-010 | Merge `chie-launch` | Close: same |
| #59 | PLAY-047 | Rehearse migration 1 on a copy of production | Close: no players' data to protect. A backup before step 1 is enough |
| #96 | PLAY-074 | Developer review of the Shéi desktop spec | Close: desktop is built |
| #97 | PLAY-075 | Book two laptop playtesters | Close: covered by #53 |
| #104 | PLAY-072 | Manual laptop pass and laptop playtests | Close: covered by #53 and #65 |
| #105 | PLAY-073 | Fix desktop must-fixes | Close: covered by #55 |
| #66 | PLAY-054 | Migration 2 | **Later**: a week after launch |
| #67 | PLAY-055 | Archive the Italian and Chinese repos | **Later**: after launch |

Milestones Sprints 1 to 5 can all close once these are moved. Their dates are past.

## Branches

Every `play-08x` and `play-09x` Giallo branch and `home-page` is **already merged** (PRs #141 to #161). Nothing on them is lost.

| Branches | State | Do |
|---|---|---|
| 14 Giallo branches (`play-081` to `play-097`) | Merged | Delete |
| `home-page` | Merged (PR #148) | Delete |
| 6 `play-quaderno-*` branches, `play-146-zoom-button`, `fix-long-press-prop-warning` | Merged | Delete |
| `backup/pre-repair-2026-11-21` | 1 commit: 10 workbook PDFs, 4 PR drafts, `.claude/launch.json` | Copy the PDFs somewhere private, then delete |
| `backup/…-parlaplay-086`, `backup/…-parlaplay-089` | 1 commit each: PR drafts for PRs already merged | Delete |

### Chi è stato? (the Giallo game)

About two thirds built, and hidden behind "Coming soon" (`ready: false` in `src/core/games.ts`).

| Done and merged | Not done |
|---|---|
| Game id (081), content and lexicon (083), solver (084), engine (085), question checking (086), inspector (087), Home listing (088), review log (089), case screen (091), Level 1 picker (092), Level 2 builder (093), notebook (094), accusation (095), desktop (097) | Migration 3 (082, 090), Progress (096), cases 2 and 3 (098: only 1 of 3 cases written), e2e with axe (099), playtest (100), fixes (101), launch (102) |

**Leave for later.** It's the best candidate for something worth paying for (below), but only once Italian players show up. These cards aren't GitHub issues, so nothing needs closing.

## Ways it could make money

Honest expectation: small at first. These are ordered by how little each needs built.

| Idea | What it is | What it needs built | Size |
|---|---|---|---|
| 1. Sell the workbook | The Italian workbook as a printable PDF or extra chapters, on Gumroad or Ko-fi, linked from `/quaderno/` | A buy link and a page. The PDFs already exist. **First check you have the right to sell it**: if it follows a published course or uses clips from a show (1.8 "Il collegio"), you may not | A day |
| 2. parlaplay Plus | Free: Level 1 of every game. Paid, monthly or a one-off: Level 2, Chi è stato? cases, new decks | A payment provider that handles VAT for you (Lemon Squeezy or Paddle), a `plus` flag on the account with RLS, a paywall screen, finishing Chi è stato?, terms and privacy updates | 2 to 3 sprints |
| 3. Class licences | Teachers of A1 Italian or HSK 1 classes pay per class per term; students join with a class code | Class codes, a teacher view of students' progress, invoicing. Only worth it after a teacher asks | 3+ sprints |

A tip jar (Ko-fi link on the round end screen) costs an hour and tells you if anyone cares enough to pay, before building idea 2.

## Where to find the first players

Aim for 50 people who finish a round, then look at what they did. Read each community's self-promotion rules first, and post as the person who made it.

| Where | Who | What to post |
|---|---|---|
| r/italianlearning, r/ChineseLanguage, r/languagelearning | Self-taught learners | A 20-second screen recording of a round, and "I made this, what's confusing?" |
| HSK study Discords and Chinese learning forums | HSK 1 learners | The 谁？ link, framed as practice for HSK 1 vocabulary |
| Your own Italian class or teacher, and local Italian cultural institutes | A1 learners with a teacher | The workbook plus Chi è? as homework practice. Teachers are also the way into idea 3 |
| Tandem and HelloTalk communities | Learners with a partner | Chi è? as something to play together |
| TikTok and Instagram Reels | Casual learners | Short clips of the CPU catching a grammar slip |
| Show HN or Product Hunt, once | Developers, early adopters | Only after the playtest fixes. Brings traffic, rarely learners |

The analytics in step 4 tell you which of these sends people who actually play.
