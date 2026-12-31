# parlaplay: every decision, in one place

![parlaplay logo](src/core/ui/logo.svg)

Written Dec 26, 2026. **The project is paused** (since Dec 7, 2026, confirmed Dec 18). This file records what was chosen; it does not restart anything.

parlaplay is a website of small games for people learning a language: guess the hidden person by asking questions in Italian (**Chi è?**) or Mandarin (**谁？**), plus an Italian workbook.

## Contents

1. [The short version](#1-the-short-version)
2. [What it looks like](#2-what-it-looks-like)
3. [How the parts fit](#3-how-the-parts-fit)
4. [Timeline and numbers](#4-timeline-and-numbers)
5. [Changes of mind, and things dropped](#5-changes-of-mind-and-things-dropped)
6. [Product, name and look](#6-product-name-and-look)
7. [Tools, libraries, services and formats](#7-tools-libraries-services-and-formats)
8. [The Italian workbook](#8-the-italian-workbook)
9. [Process](#9-process)
10. [Platform decisions (D1 to D24)](#10-platform-decisions)
11. [Chi è? decisions (D1 to D36)](#11-chi-è-decisions)
12. [谁？ decisions (D1 to D25)](#12-谁-decisions)
13. [Desktop decisions: Chi è? (DD) and 谁？ (ZD)](#13-desktop-decisions)
14. [Chi è stato? decisions (GD)](#14-chi-è-stato-decisions)
15. [After the build: the December review](#15-after-the-build-the-december-review)
16. [Open questions and mismatches](#16-open-questions-and-mismatches)
17. [Planned but not built](#17-planned-but-not-built)

### How to read the tables

- **Date** in the logs is the day the current wording first appeared in git, so it can be after the choice itself.
- **Decision** and **Why** in the decision logs (sections 10 to 14) are copied word for word from the specs.
- 👤 marks a choice a source says the owner made. Unmarked means the source does not say who chose.
- **not recorded** means no source gives it. Nothing here is filled in by guesswork.
- **Outcome** comes from the specs, commits, pull requests and the Dec 7 review. **In force** means the spec and code still follow the choice; I did not re-test each one.
- **Old chats** were searched on Dec 26, at your request. The ones about this project date from December (the review and the tidy-up); I found none from the October and November build, so the reasons for build-time choices come from the repository only.
- "PR 147" and "issue 81" are numbers in [the GitHub repository](https://github.com/jennarbates/parlaplay).

---

## 1. The short version

| Question | Answer |
|---|---|
| What is it? | One site, one login, a game per language, built for phones first |
| Is it live? | **No.** `parlaplay.games` had no DNS record on Dec 7. The merged site ran only on a hand-deployed playtest address |
| What is live? | The older Italian-only Chi è? at `chie.parlaplay.games` (as of Dec 7) |
| Has anyone else played it? | Not according to the record: the playtest findings log is empty |
| Built | Chi è?, 谁？, sign-in and sync, desktop layouts, the handoff page, the workbook |
| Part built | Chi è stato? (about two thirds, shown as "Coming soon") |
| Next, if picked up | Deploy, sign-in email, auto-deploy, analytics, three playtests |

```mermaid
flowchart TD
    idea["Guess-who game<br/>in Italian"] --> chie["Chi è? built<br/>Oct 6"]
    chie --> shei["谁？ for Chinese<br/>Oct 7"]
    shei --> one["Merged into parlaplay<br/>Oct 7 to 13"]
    one --> extra["Workbook, home page,<br/>Chi è stato?<br/>Oct 15 to Nov 19"]
    extra -.->|planned Nov 13| launch["Launch<br/>did not happen"]
    launch --> review["Review<br/>Dec 7"]
    review --> pause(["Paused"])
```

## 2. What it looks like

Screenshots taken Dec 26, 2026 from the playtest build, as a guest.

| Home page (phone) | Chi è?, your turn | Chi è?, the answer |
|:---:|:---:|:---:|
| <img src="docs/decisions/home-phone.png" width="250" alt="Home page: Choose a game"> | <img src="docs/decisions/it-game-phone.png" width="250" alt="Chi è? board with Italian questions"> | <img src="docs/decisions/it-answer-phone.png" width="250" alt="All 24 faces and the answer No, non ha i capelli biondi"> |

| 谁？, phone | The workbook, phone |
|:---:|:---:|
| <img src="docs/decisions/zh-game-phone.png" width="250" alt="谁？ board with pinyin questions"> | <img src="docs/decisions/quaderno-phone.png" width="250" alt="Tutt* a tavola! workbook with six chapters"> |

**Chi è? on a laptop**: a 6 × 4 board with a side panel.

![Chi è? on a laptop](docs/decisions/it-game-desktop.png)

**谁？ on a laptop**: the same layout, with pinyin over the characters.

![谁？ on a laptop](docs/decisions/zh-game-desktop.png)

## 3. How the parts fit

### The overview

```mermaid
flowchart TB
    player(["Learner, phone or laptop"])
    subgraph site["Website: React app on Cloudflare"]
        shell["src/core<br/>picker, sign-in, settings,<br/>progress, storage, sync"]
        it["src/languages/it<br/>Chi è? and Chi è stato?"]
        zh["src/languages/zh<br/>谁？"]
        wb["/quaderno/<br/>Italian workbook"]
        shell -->|loads only when visited| it
        shell -->|loads only when visited| zh
    end
    device[("IndexedDB<br/>guest progress")]
    supa[("Supabase<br/>accounts and history")]
    ses["AWS SES<br/>sign-in code email"]
    sentry["Sentry<br/>errors only"]
    handoff["chie. handoff page<br/>(built, to be skipped)"]
    player --> shell
    player --> wb
    shell <--> device
    shell <--> supa
    wb <--> supa
    supa --> ses
    shell --> sentry
    handoff -.->|guest progress in the URL fragment| shell
```

### One turn of a game

The engine is a pure function, `step(state, action, content)`: no React, no screen, no clock.

```mermaid
flowchart LR
    ask["You build or tap<br/>a question"] --> check{"Grammar<br/>and meaning OK?"}
    check -->|rejected| fix["Explain the mistake,<br/>try again"] --> ask
    check -->|"OK, or a soft slip"| ans["Computer answers<br/>in the language"]
    ans --> flip["You flip down faces"]
    flip --> cpu["Computer asks you"]
    cpu --> yes["You answer"]
    yes --> log["Each answer is rated<br/>for spaced repetition"]
    log --> ask
```

### Where progress is kept

```mermaid
flowchart LR
    play["A round"] --> log["review_log<br/>append-only, the source of truth"]
    log --> fsrs["FSRS replay<br/>(ts-fsrs)"] --> cards["cards<br/>a cache of the schedule"]
    log --> idb[("Device")]
    idb -->|"signed in: outbox, then upload"| db[("Supabase,<br/>one language column per row")]
```

## 4. Timeline and numbers

### Timeline

```mermaid
gantt
    title parlaplay, October to December 2026
    dateFormat YYYY-MM-DD
    axisFormat %b %d
    todayMarker off
    section Build
    Spec, backlog, Chi è?            :done, 2026-10-06, 1d
    谁？ and the merge                :done, 2026-10-07, 7d
    Desktop, handoff, accessibility  :done, 2026-10-08, 6d
    section Extras
    Chi è stato? (two thirds)        :active, 2026-10-15, 26d
    Italian workbook                 :done, 2026-10-18, 24d
    Home page and workbook sync      :done, 2026-10-29, 6d
    Zoom button                      :milestone, 2026-11-19, 0d
    section Launch and pause
    Planned launch (missed)          :crit, milestone, 2026-11-13, 0d
    Review, paused                   :milestone, 2026-12-07, 0d
    Issues and branches tidied       :milestone, 2026-12-18, 0d
```

### Commits per day (merge commits left out)

```mermaid
xychart-beta
    title "Commits per day, 2026"
    x-axis ["10-06", "10-07", "10-08", "10-09", "10-12", "10-13", "10-15", "10-18", "10-29", "11-01", "11-02", "11-03", "11-04", "11-09", "11-10", "11-19", "12-07"]
    y-axis "commits" 0 --> 75
    bar [70, 37, 15, 1, 18, 13, 12, 1, 3, 1, 5, 4, 2, 4, 4, 4, 1]
```

### Lines of TypeScript and SQL by part

First bar chart: app code. Second: its tests.

```mermaid
xychart-beta
    title "App code, lines"
    x-axis ["core", "Chi è? + stato", "谁？", "scripts", "workbook sync", "database"]
    y-axis "lines" 0 --> 8000
    bar [4183, 7359, 5038, 1165, 211, 195]
```

```mermaid
xychart-beta
    title "Tests, lines"
    x-axis ["core", "Chi è? + stato", "谁？", "scripts", "workbook sync", "browser e2e"]
    y-axis "lines" 0 --> 9000
    bar [3705, 6331, 3160, 1934, 82, 8714]
```

The workbook page itself is one HTML file of 10,832 lines.

### GitHub issues: how the 93 ended

```mermaid
pie showData
    title "93 issues on Dec 26"
    "Done" : 53
    "Closed as not planned" : 29
    "Still open" : 11
```

All 73 pull requests were merged. The 11 open issues are 13, 26, 53, 54, 55, 62, 63, 64, 65, 66 and 67 (launch, playtests, cleanup).

### Planned effort, by sprint

```mermaid
xychart-beta
    title "Backlog points per planned sprint (102 cards, 221 points)"
    x-axis ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"]
    y-axis "points" 0 --> 70
    bar [17, 13, 57, 62, 3, 9, 29, 21, 10]
```

S1 spec and vendors · S2 fork point · S3 merged site on staging · S4 fix and launch · S5 cleanup · S6 to S9 Chi è stato?. The sprint dates ran to Jan 8, 2027; the code moved much faster than the plan.

### Content in the games

| | Chi è? | 谁？ | Chi è stato? |
|---|---|---|---|
| Characters | 24 | 24 | reuses Chi è?'s 24 |
| Words in the lexicon file | 27 entries | 28 entries | 17 entries |
| Other | 3 question templates | 6 grammar points, 300-word HSK 1 list | 14 question frames, 1 case |

## 5. Changes of mind, and things dropped

```mermaid
flowchart LR
    subgraph s1["Sign-in"]
        a1["Magic link"] -->|"link often opens in another app"| a2["6-digit email code"]
    end
    subgraph s2["Domain"]
        b1["chie.1412labs.com"] -->|"that domain was someone else's"| b2["chie.parlaplay.games"]
        b2 -->|"one site, one login"| b3["parlaplay.games/it"]
    end
    subgraph s3["Two apps or one"]
        c1["谁？ as its own repo, site and database"] -->|"two sites mean two logins"| c2["One repo, one database"]
    end
    subgraph s4["What / does"]
        d1["Opens your last language"] -->|"more than one game per language"| d2["Home page with every game"]
    end
```

```mermaid
flowchart LR
    subgraph s5["Zoom a card on desktop"]
        e1["Hover preview, 350 ms"] --> e2["Beside the card, then over it"]
        e2 -->|"popped up mid-aim"| e3["700 ms delay"]
        e3 -->|"still in the way"| e4["Magnifying-glass button"]
    end
    subgraph s6["Old players at chie."]
        f1["Plain redirect"] -->|"would lose guest progress"| f2["Handoff page, built and tested"]
        f2 -->|"Dec 7: there are no players to protect"| f3["Plain redirect again"]
    end
```

### Tried or considered, then dropped

| What | When | Why dropped | Instead | Source |
|---|---|---|---|---|
| Magic-link sign-in | Oct 6 | The link often opens in a different browser on phones | 6-digit code | Chi è? spec v0.4, D10 |
| `chie.1412labs.com` | Oct 6 | Someone else owns `1412labs.com` | `parlaplay.games` | commit d73e71c, D30 |
| Audio | Oct 6 | Browser voices are uneven | Future work | Chi è? D13, 谁？ D15 👤 |
| Offline play | Oct 6 | Less to build and debug | Online only | Chi è? D14 |
| Hover preview on cards | Oct 7 to Nov 19 | Popped up while the pointer was only crossing the board | Zoom button | issue 146, PR 164 |
| Holding Enter doing three things | Oct 12 | Bug: picked, confirmed and restarted in one press | Repeats ignored | PR 115 |
| Outside reviewers for the specs | Dec 7 to 18 | "The site is built from it" | Cards closed | relaunch review, issues 15, 16, 96 |
| Migration rehearsal on a copy of production | Dec 7 to 18 | No players' data to protect | A backup before deploying | relaunch review, issue 59 |
| Playwright 1.63 | Oct 7 | Its Linux WebKit crashed CI now and then | Pinned 1.64 beta | commit 2fde78a |
| Sprint reviews and retros | Oct to Dec | not recorded | The relaunch review stands in for Sprints 1 to 5 | relaunch review |
| Tip jar | Dec 7 👤 | "not yet"; no reason given | Nothing yet | chat "Chat management and orchestration" |
| 24 merged branches, 3 backup branches | Dec 18 | Already merged; backups held workbook PDFs in a public repository | Only `main` is left; PDFs kept outside the repository | project board |

## 6. Product, name and look

| Date | Decided | Why | Other options | Outcome | Source |
|---|---|---|---|---|---|
| Oct 6 | A Guess-Who style game where every move is a small, checked piece of the language | Practise Italian by using it | not recorded | The core of both games | Chi è? spec 1 |
| Oct 6 | Name the Italian game **Chi è?** | not recorded | not recorded | Built | spec v0.1 |
| Oct 7 | Name the Chinese game **谁？ (Shéi?)** | 谁 is an HSK 1 word, and it avoids Hasbro's marks | not recorded | Built | 谁？ D25 |
| Oct 6 | Never use Hasbro titles in public | Trademarks | not recorded | Broken twice: issue 146's title and a commit say "Guess Who" | relaunch review |
| Oct 7 | Call the joint site **parlaplay** | `parlaplay.games` was bought for this and later language games | not recorded | Domain owned, not yet serving | Chi è? D30, commit d73e71c |
| Oct 15 | A second Italian game, **Chi è stato?**, a theft mystery | Practise question words | not recorded | Two thirds built | PR 137, GD1 to GD13 |
| Oct 6 | Characters drawn from stacked SVG layers, placeholder art first | Unblocks the build; final art drops in by file name | Final art first | Placeholder art is still in use | Chi è? D9 |
| Oct 8 | Logo: a speech bubble with a play triangle, and a wordmark drawn from round strokes by a script | Looks the same everywhere and needs no font licence | A font-set wordmark | Top left on every screen but `/import` | `scripts/logo.py`, D23 |
| Oct 6 to 8 | Colours: Tailwind rose-600 bubble, stone-900 "parla", rose-700 "play"; stone greys and amber highlights in the app | not recorded | not recorded | In the code | `scripts/logo.py`, `src/` |
| Oct 6 | English for buttons and menus, the target language for the game | HSK 1 lacks words like "guess"; consistent across games | Translated interface | Built | 谁？ D16 |
| Oct 15 | Your own card bigger, in an amber frame 👤 | Easy to miss and too small to read | A taller top bar | Built | issue 131, DD15, ZD20 |
| Oct 15 | "What you know": the facts found so far, in the target language only 👤 | Facts are what narrow the board | not recorded | Built | issue 132, DD16, ZD21 |
| Oct 15 | Sign-in reminder at round end for guests only | It was shown to signed-in players too | not recorded | Fixed | issue 133, PR 134 |
| Oct 8 | Tab title follows the game; show a bar while a language loads; reword the hint "Is he a woman?" | Found on the playtest build | not recorded | Fixed | issue 81, PR 82 |

## 7. Tools, libraries, services and formats

| Choice | Used for | Why | Other options | Source |
|---|---|---|---|---|
| React + TypeScript (strict) + Vite | The app | not recorded | not recorded | Chi è? spec 9 |
| React Router | Pages and lazy loading | "Closest to the industry standard" | not recorded | D22 |
| Zustand | App state | not recorded | not recorded | spec 9 |
| Tailwind CSS | Styling and the bottom sheet | Fast mobile layouts | not recorded | D18 |
| Zod | Checking every content file and import | not recorded | not recorded | commit "Zod schemas for all content" |
| `ts-fsrs` | Spaced repetition | not recorded | not recorded | spec 6 |
| `idb` | IndexedDB wrapper | A small wrapper | not recorded | spec 9 |
| Supabase (Postgres, sign-in, row-level security) | Accounts and sync | not recorded | not recorded | spec 7 |
| Cloudflare Workers static assets | Hosting | Free tier allows commercial use; previews | Vercel (free plan is non-commercial), GitHub Pages (forbids running a business, no previews) | D11, D29 |
| AWS SES, Resend as fallback | Sign-in email | Supabase's sender is for testing only | Supabase built-in | D15 |
| Sentry, errors only | Crash reports | See real crashes without tracking people | Replay and tracing (turned off) | D19, platform D18 |
| Vitest, fast-check, Playwright | Tests | not recorded | not recorded | spec 9 |
| `@axe-core/playwright` | Accessibility checks | Target WCAG 2.2 AA | not recorded | PRs 127, 128 |
| PGlite | Testing migrations without a server | Migrations are tested before reaching any database | not recorded | README |
| pnpm, ESLint, Prettier, GitHub Actions | Tooling and CI | Closest to the industry standard | not recorded | D22 |
| Content as JSON with Zod schemas | Words, characters, messages | Data is easier to review than inflection rules | Code that inflects words | D2 |
| SVG layers on a 100 × 120 canvas | Faces | New art drops in by file name | not recorded | README |
| Seeded generator scripts | 24 characters that pass the fairness rules | Balance is met by construction | Hand-picking | D20 |
| Python `backlog.py` to `backlog.md`, `.csv`, `issues.json` | The backlog | One data source, validated | Editing GitHub by hand | `planning/README.md` |
| URL fragment, gzip, 900 KB cap | Handoff data | Fragments never reach a server; 2 MB was refused in tests | Plain redirect, cross-origin tricks | platform D9, D22 |

## 8. The Italian workbook

`/quaderno/` is a self-study workbook for *Tutt\* a tavola!* Volume 1 by Stacy Giufre and Melina Masterson, licensed **CC BY-NC 4.0** (credited in the page footer).

| Date | Decided | Why | Other options | Outcome | Source |
|---|---|---|---|---|---|
| Oct 18 | Add an interactive workbook for chapters 1 to 3 | not recorded | not recorded | Built | PR 147 |
| Oct 18 | One self-contained HTML file, outside the app | Served as is; does not touch the app bundle | Part of the React app | Changed on Nov 2 | commit b2cba34 |
| Oct 18 | Look: an Italian squared-paper exercise book, blue pen for answers, red pencil for corrections; Bodoni Moda and Instrument Sans from Google Fonts; light and dark | not recorded (the file says it was first written as a Claude artifact) | not recorded | Built | `quaderno/index.html` |
| Oct 18 | Partner activities become solo games (tombola, dice, tris, clock) | A learner studying alone has no partner | not recorded | Built | PR 147 |
| Nov 2 | Link it from the home page as a small text link | A card pushed the page past the no-scroll limit on small phones | A card | Built | commit f82aa50 |
| Nov 2 | Sync progress to the account, keep best scores, add a reset | Follow the learner across devices | Device only | Built; production table not yet applied | PR 154 |
| Nov 3 | Show "Saving…" until a change has really saved | It said "Saved" during the 1.5 s wait | not recorded | Fixed | commit 1fecadc |
| Nov 9 | Add chapters 4 to 6 (168 exercises in total) | not recorded | not recorded | Built | PR 159 |
| Nov 10 | Every chapter 1 to 5 vocabulary word appears in a game; house "Vedo, vedo" and odd-one-out games; a typing "Difficile" mode | not recorded | not recorded | Built | PR 162, commits |
| Nov 19 | Three games for chapter 6, added at the end of each section | Chapter 6 had exercises but no games; appending keeps saved progress | not recorded | Built | commit 034b2c2 |

## 9. Process

| Date | Decided | Why | Source |
|---|---|---|---|
| Oct 6 | Write the spec and backlog first, and run it like a team project on GitHub | Keep scope under control, and practise the process 👤 | README |
| Oct 6 | Anything not in the spec's "in scope" column is out; new ideas go to future work | Scope control | spec 1 |
| Oct 6 | One-week sprints, points of 1, 2, 3 or 5, one card in progress | not recorded | `docs/process.md` |
| Oct 6 | A card is done only with tests, green CI and a merged pull request | not recorded | `docs/process.md` |
| Oct 6 | A decision log in each spec, changelogs, and paper traces before building | Find gaps before coding | specs, `docs/reviews/` |
| Oct 6 | A 90% line-coverage gate on each game engine | not recorded | README |
| Oct 7 | Keep the history of both older repositories when merging | Both histories stay searchable | platform D4 |
| Oct 7 | Forbid React, DOM and time in engines with a lint rule | Keep the rules testable | commit d183523, spec 9 |
| Oct 8 | A separate playtest Worker against the staging database | A tester can never touch production or replace the live site | README, PR 80 |
| Oct 13 | Where the owner was not asked, note "decided for the owner, to be confirmed" | So it can be revisited | ZD17, ZD19 |

The repository also carries pull-request descriptions marked as generated with Claude Code. No separate rule about using AI is recorded in the repository.

## 10. Platform decisions

Source: [`docs/spec.md`](docs/spec.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| D1 | Oct 7 | One site at `parlaplay.games`, games at `/it` and `/zh` | One origin is what makes one login and one device store possible | not recorded | In force |
| D2 | Oct 7 | Language codes are BCP 47 primary subtags (`it`, `zh`) and double as URL segments | Standard, short, and the same string in URLs, storage keys and the database | not recorded | In force |
| D3 | Oct 7 | One repo with `src/core` and `src/languages/{code}`, not two apps sharing a package | Two apps mean two origins: separate sessions and IndexedDB, so no single login without cross-origin tricks | Two apps sharing a package | In force |
| D4 | Oct 7 | New repo from Chi è?'s history, created early for planning; `chie-launch` merged in on Oct 30; Shéi merged in with history | Chi è? is the launched trunk; both histories stay searchable; issues need a repo with the spec on `main` now | not recorded | Merged early, on Oct 7; the `chie-launch` tag was never made |
| D5 | Oct 7 | One Supabase project per environment; a `language` column referencing a `languages` table | One set of tables and RLS; a new language is one row; no extra projects or cost | A project per language | In force |
| D6 | Oct 7 | Reuse Chi è?'s staging and production projects | They exist, production is already Pro, and the Free plan allows only 2 active projects | not recorded | In force |
| D7 | Oct 7 | `supabase/migrations/` lives only in `jennarbates/parlaplay` | The CLI refuses to push when the database has migrations its folder lacks; one owner avoids that | not recorded | In force |
| D8 | Oct 7 | Migration 1 defaults `language` to `'it'`; migration 2 removes the default 14 days later | The live Chi è? app keeps working unchanged until it is replaced | not recorded | First half built; migration 2 not written |
| D9 | Oct 7 | Chi è? guests move through a fragment handoff page, not a plain redirect | IndexedDB is per origin; a redirect would lose every guest's progress. Fragments never reach a server | Plain redirect | Built, then 👤 to be skipped (Dec 7) |
| D10 | Oct 7 | Keep the handoff page 6 months, then a plain redirect | Long enough for occasional players to return once | not recorded | Moot if the handoff is skipped |
| D11 | Oct 7 | Separation enforced in the client and by tests; RLS checks only the user | A user may read all their own languages; RLS by language would add nothing for privacy | Separation by row-level security | In force |
| D12 | Oct 7 | Level per language in `language_settings`; device settings per language in IndexedDB | A learner is often at different levels in different languages | not recorded | In force |
| D13 | Oct 29 | `/` is the home page, listing every language and its games; `/languages` shows the same page. (Was: `/` opens the last language.) | With more than one game per language, one page that reaches every game and language beats skipping to the last one | `/` opens the last language (the first version) | In force |
| D14 | Oct 7 | Following a link does not change the last language; choosing or playing does | A shared link should not change someone's default | not recorded | In force |
| D15 | Oct 7 | One save-guest prompt for all languages | One decision per sign-in, not one per language | not recorded | In force |
| D16 | Oct 7 | Sign-out and account deletion cover every language | One account is one person's data | not recorded | In force |
| D17 | Oct 7 | Each language's module is lazy-loaded | Keeps the 250 KB budget per page as languages are added | not recorded | In force |
| D18 | Oct 7 | One Sentry project tagged by language | One place to look; the free plan allows one user | not recorded | In force |
| D19 | Oct 7 | Sender `hello@parlaplay.games`, subject `Your parlaplay sign-in code` | Neutral for every language; SES production access is per account and Region, so it carries over | not recorded | Template merged; sender not set up (issue 13) |
| D20 | Oct 7 | Chi è? launches unchanged on Oct 29; the merged site launches with Shéi on Nov 13 | Keeps the merge from risking Chi è?'s launch | not recorded | Merged site did not launch |
| D21 | Oct 7 | Lexicon ids must be disjoint across languages | Makes the compatibility window safe and keeps Progress labels unambiguous | not recorded | In force |
| D22 | Oct 7 | The handoff gzips its data and refuses above 900 KB encoded | Measured: 1 MB fragments arrive and 2 MB are refused on desktop; gzip makes JSON several times smaller, and a clear refusal beats a silent failure | not recorded | In force |
| D23 | Oct 8 | A logo (speech bubble and stroke-drawn wordmark) at the top left of every screen but `/import`, including the game, linking to `/`; the bubble alone in the game's top bar on phones | One way home from anywhere; `/` is the home page, listing every language and game (4.3). The round is saved, so leaving the game loses nothing. `/import` is excluded so a handoff cannot be abandoned halfway. The full logo would push the game bar's items off one line at 360 px | Full logo in the game bar | In force |
| D24 | Dec 7 | `chie.parlaplay.games` redirects plainly to `parlaplay.games`; no handoff page is deployed (replaces D9 and D10) | There are no old players to carry over | Deploy the handoff page | In force |

## 11. Chi è? decisions

Source: [`docs/games/it.md`](docs/games/it.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| D1 | Oct 6 | Questions come only from templates; no free typing in MVP | Grammar checking stays exact and fully testable | Free typing | In force |
| D2 | Oct 6 | Every inflected form is stored as data; no inflection code | Small vocabulary; data is easier to review than rules | Inflection code | In force |
| D3 | Oct 6 | A wrong guess loses the round | It is the official board game rule; a confirm dialog guards against accidental guesses | not recorded | In force |
| D4 | Oct 6 | The CPU always uses the true answer, even if the player answered wrongly | The CPU never makes an impossible guess; the mistake is still logged | not recorded | In force |
| D5 | Oct 6 | The review log is append-only and the source of truth; cards are a cache | Sync becomes a conflict-free union, and scheduling can be rebuilt | not recorded | In force |
| D6 | Oct 6 | Guest mode is local only (no anonymous Supabase accounts) | No server rows or cost for people who never sign up | Anonymous Supabase accounts | In force |
| D7 | Oct 6 | Correct Sì/No answers are capped at `hard` | A yes/no answer can be right by luck | not recorded | In force |
| D8 | Oct 6 | The CPU plays smart (best split every time) | A real opponent makes the player's questions matter; Easy mode can come later | Easy mode | In force |
| D9 | Oct 6 | Placeholder SVG art for the MVP | Unblocks the build; final art drops in by file name | not recorded | Placeholder art still in use |
| D10 | Oct 6 | A 6-digit email code is the only sign-in (changed from magic link in v0.4) | No passwords; works when the email opens in another app or browser, and guest data stays in the tab that asked | Magic link; passwords | In force |
| D11 | Oct 6 | Host on Cloudflare (Workers static assets) | Free tier allows commercial use, static requests are unlimited | Vercel, GitHub Pages | In force |
| D12 | Oct 6 | Single rounds, no match score | Keeps the MVP small; championship mode is future work | Championship mode (first to 5) | In force |
| D13 | Oct 6 | No audio in the MVP | Browser voices are uneven; reading practice comes first | Browser voices | In force |
| D14 | Oct 6 | Online only, no service worker | Less to build and debug; offline is future work | Service worker, offline | In force |
| D15 | Oct 6 | Sign-in emails sent through AWS SES, with Resend as the fallback | Supabase's built-in sender is for testing only; SES approval can be slow or refused | Supabase's built-in sender | parlaplay sender not set up |
| D16 | Oct 6 | Local Supabase for dev and tests, a staging project for previews, a production project | Tests run without the network; previews never touch real data; free tier allows 2 projects | not recorded | Staging and production exist |
| D17 | Oct 6 | Accept free-tier pausing until launch | Guests are unaffected; Pro costs $25/month | Paying for Pro at once | In force until a launch |
| D18 | Oct 6 | Tailwind CSS and a bottom-sheet layout | Fast mobile layouts; the board never shrinks | not recorded | In force |
| D19 | Oct 6 | Sentry for errors only | See real crashes without tracking people | not recorded | In force |
| D20 | Oct 6 | Characters come from a seeded generator script | Balance rules are met by construction | not recorded | In force |
| D21 | Oct 6 | Content ids are permanent; games store a content version | Review history never points at missing words | not recorded | In force |
| D22 | Oct 6 | pnpm, ESLint, Prettier, React Router, GitHub Actions, a preview per pull request | Closest to the industry standard for this stack | not recorded | In force |
| D23 | Oct 6 | Vocabulary is checked against the *Profilo della lingua italiana* | It is the CEFR word-level reference for Italian; fitting the board does not make a word A1 | Judging by what fits the board | In force |
| D24 | Oct 6 | Adjective agreement errors are soft at Level 2 | A1 syllabi disagree on whether learners must produce agreement; showing the fix teaches without punishing | Rejecting the question | In force |
| D25 | Oct 6 | `occhi castani` and `occhi marroni` are both accepted; `capelli marroni` gets a word-choice hint | Both are common for eyes and exams name neither; rejecting either would mark real Italian wrong | Rejecting one of the two | In force |
| D26 | Oct 6 | Hats are drawn high so short hair always shows | Every attribute must be visible or the game is unfair | not recorded | In force |
| D27 | Oct 6 | Long-press detail view with no text; colorblind mode with labels is future work | Small details become visible without giving away the Italian | Labels on every card | In force |
| D28 | Oct 6 | Account deletion by email request at launch | Meets data-protection duties with no code; in-app deletion later | In-app delete button | In the privacy note |
| D29 | Oct 6 | Hosting stays on Cloudflare, not GitHub Pages | Pages forbids running a business or SaaS, has no previews and no SPA fallback | GitHub Pages | Cloudflare kept |
| D30 | Oct 6 | App and email on `chie.parlaplay.games` | A studio domain bought for this and future language games, each on its own subdomain; its DNS is on Cloudflare, so the Worker custom domain and the SES records live in one place | not recorded | Live at Dec 7; platform D1 replaces it |
| D31 | Oct 6 | Keep the server `cards` table, guarded by `log_count` | Ready for server features like due-word emails; stale devices can't overwrite newer state | not recorded | In force |
| D32 | Oct 6 | No daily new-card limit in the MVP | Gameplay doesn't follow the schedule yet, so a limit would only discard data | A daily limit | In force |
| D33 | Oct 6 | "Quit round" button; starting a new round abandons the saved one | Every round ends in a recorded result | not recorded | In force |
| D34 | Oct 6 | The `games` row is written at START | Review rows always have a game to point to | not recorded | In force |
| D35 | Oct 6 | Unsynced sign-out warns and lets the user choose | Shared devices still work; progress isn't lost silently | not recorded | In force |
| D36 | Oct 6 | Launch moved to October 29 | Four working days to fix playtest findings | Oct 22 | Old Chi è? is live; exact launch date not recorded |

## 12. 谁？ decisions

Source: [`docs/games/zh.md`](docs/games/zh.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| D1 | Oct 7 | Board of people and things (gender, job, place, pets, things) instead of faces | HSK 1 has no words for hair, eyes, glasses, hats or colors; this board uses only HSK 1 words | A board of faces | In force |
| D2 | Oct 7 | One question shape, no templates; the object's category picks the predicate | Every HSK 1 question here is pronoun + verb + object + 吗; templates would add nothing | Question templates | In force |
| D3 | Oct 7 | The 2025 HSK 1 list (300 words) is the reference | It replaces the old 150-word list from the July 2026 exams onward | The old 150-word list | In force |
| D4 | Oct 7 | Every board word is checked against `hsk1.json` by a test; names are the only exception | The game's promise is "HSK 1 only"; a test keeps it true as content changes | not recorded | In force |
| D5 | Oct 7 | Answers repeat the verb (`有` / `没有`), then give the full sentence | That is how Chinese answers yes/no questions, and it teaches 不 versus 没 every turn | not recorded | In force |
| D6 | Oct 7 | Answers repeat the asker's pronoun | The answer must never reveal the secret's gender | not recorded | In force |
| D7 | Oct 7 | The player may use 他 or 她; a mismatch after the gender is known is a soft slip | Before asking, the player cannot know; after, choosing the right one is a real skill worth showing without punishing | not recorded | In force |
| D8 | Oct 7 | The CPU uses 他 unless all its candidates share a gender | 他 is the traditional form for unknown gender; using 她 only when certain is natural | not recorded | In force |
| D9 | Oct 7 | Level 2 is a free-order tile tray, not fixed slots | Word order is the core HSK 1 grammar skill; fixed slots would remove it | Fixed slots | In force |
| D10 | Oct 7 | Level 2 answers offer 7 buttons including the invalid `不有` | Choosing the verb and its negation is the skill; `不有` is the most common beginner error | not recorded | In force |
| D11 | Oct 7 | `有` + job is rejected without logging a mistake | `他有老师吗？` is correct Chinese; marking it wrong would teach something false | not recorded | In force |
| D12 | Oct 7 | Grammar points are logged as `slip` rows, not FSRS cards | Gives a useful Mistakes tab without designing grammar practice yet | not recorded | In force |
| D13 | Oct 7 | Pinyin shows 不 sandhi (`bú shì`) but not third-tone sandhi | Matches what learners hear and what dictionaries print | not recorded | In force |
| D14 | Oct 7 | Simplified characters, pinyin always at Level 1, toggle at Level 2 | HSK uses simplified; Level 2 should push reading characters without stranding the learner | Traditional characters | In force |
| D15 | Oct 6 | 👤 No audio in the MVP | The owner's choice for a smaller build; clips are the first future feature | not recorded | In force |
| D16 | Oct 7 | English UI chrome and buttons | HSK 1 lacks words like "guess"; consistent with Chi è?'s English chrome | not recorded | In force |
| D17 | Oct 7 | System fonts with `lang="zh-Hans"`, no web font | A Chinese web font would blow the 250 KB budget; `lang` prevents Japanese glyph shapes | A Chinese web font | In force |
| D18 | Oct 7 | New repo copied from Chi è?, no shared package yet | Two games are not enough to know what should be shared | A shared package | Replaced by platform D3 and D4 |
| D19 | Oct 7 | Separate Supabase projects and accounts from Chi è? | Keeps each game's data and RLS simple; shared accounts are future work | Shared accounts | Replaced by platform D5 |
| D20 | Oct 7 | `shei-staging` created after Chi è? goes Pro; guest-only previews before that | The free plan allows 2 active projects and Chi è? uses both | not recorded | Replaced by platform D6 |
| D21 | Oct 7 | Same SES account, new domain identity | Production access is per account and Region, so Shéi inherits it | not recorded | Replaced by platform D19 |
| D22 | Oct 7 | Half-day capacity until Oct 29, launch Fri Nov 13 | Built in parallel with the Chi è? launch, with 3 fix days after the playtest | not recorded | Launch did not happen |
| D23 | Oct 7 | Each character has 1 to 3 pets and things | A card with all five is unreadable at 80px; one with none looks broken | not recorded | In force |
| D24 | Oct 8 | Desktop layout from day 1, reusing `it-desktop.md` | Chi è?'s desktop parts move to `src/core` and Shéi uses them; `zh-desktop.md` is the full desktop spec | not recorded | In force |
| D25 | Oct 7 | Name `谁？` (Shéi?), on `shei.parlaplay.games` | 谁 is itself an HSK 1 word, and the name avoids Hasbro's marks | not recorded | Name kept; address replaced by /zh |

## 13. Desktop decisions

### Chi è? on desktop

Source: [`docs/games/it-desktop.md`](docs/games/it-desktop.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| DD1 | Oct 7 | Desktop starts at `lg` (1024px), on width only | Room for a 6-column board and a 22rem panel; narrower is better served by the phone layout. It is Tailwind's default breakpoint | not recorded | In force |
| DD2 | Oct 7 | A side panel replaces the bottom sheet on desktop | A laptop has width, not height; the questions sit beside the board, so the board never shrinks | Bottom sheet | In force |
| DD3 | Oct 7 | The panel reuses `sheetFor()` output | One source of truth for what each phase shows; phone and desktop cannot drift | not recorded | In force |
| DD4 | Oct 7 | The board is 6 × 4 on desktop | Fits a landscape area; cards are about 55% bigger than 4 × 6 at 1440 × 900 | not recorded | In force |
| DD5 | Oct 7 | No DesktopNav on Game | A focus screen; all the height goes to the board; the menu already has "Quit round" | not recorded | In force |
| DD6 | Nov 19 | A zoom button on each card and right-click instead of long-press | Long-press is slow with a mouse and nobody finds it. A hover preview was tried first and popped up while the pointer was only crossing the board (#146) | Long-press; hover preview | In force |
| DD7 | Oct 7 | Single-key shortcuts, `s` and `n` for Sì and No | Fast play with both hands on the keyboard; the keys match the Italian words | not recorded | In force |
| DD8 | Oct 7 | No Level 2 tile letter shortcuts | About 30 tiles cannot map to single keys without modes; Tab and arrows are enough for v1 | A letter per tile | In force |
| DD9 | Oct 7 | Shortcut logic is a pure `shortcuts.ts` | Testable in Vitest's node environment without a DOM | not recorded | In force |
| DD10 | Oct 7 | Progress stats come only from existing data | No schema, sync or backend change | not recorded | In force |
| DD11 | Oct 7 | Nothing changes below 1024px | The phone experience is built and tested; the desktop work must not risk it | not recorded | In force |
| DD12 | Oct 7 | 👤 Desktop work runs before launch, by Day 11 | The user's choice; the MVP build is ahead of plan, and finishing by Day 11 lets the existing playtest cover desktop | not recorded | Done |
| DD13 | Oct 7 | Desktop is tested by the MVP playtesters | No separate recruiting; at least 2 play one round on a laptop | Recruiting separate testers | No playtests have run |
| DD14 | Oct 7 | The board grid uses rows of `gridcell`s (ARIA grid) | Arrow-key movement then follows the WAI-ARIA grid pattern that screen readers expect | not recorded | In force |
| DD15 | Oct 15 | 👤 Your card is bigger within the 56px bar, and a larger copy (128px tall) heads the side panel on screens at least 800px tall (#131) | It was easy to miss and too small to read details like eye colour. A taller bar would shrink every board card and break platform spec 8.4. The panel copy needs 153px, which at 1024 × 640 the panel does not have (ZS 6.3), so it shows only from 800px tall, and is hidden from assistive technology because the bar's card is the one to click. Decided by the owner on 2026-10-15 | A taller top bar | In force |
| DD16 | Oct 15 | 👤 "What you know" sits under the side panel's body and keeps at least 10rem once there is a fact (#132) | Chi è? has no round log; the facts are what narrow the board, and the body already scrolls. Decided by the owner on 2026-10-15 | not recorded | In force |

### 谁？ on desktop

Source: [`docs/games/zh-desktop.md`](docs/games/zh-desktop.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| ZD1 | Oct 8 | No new stored data or content | Desktop is presentation; everything shown exists in content and `history` | not recorded | In force |
| ZD2 | Oct 8 | Chi è?'s language-neutral desktop parts move to `src/core/ui` | One fix reaches both games and copies cannot drift; Chi è?'s unedited tests guard the move | not recorded | In force |
| ZD3 | Oct 8 | 👤 Board on the left, a fixed `minmax(24rem, 28rem)` panel on the right, as Chi è? | The owner's choice, for a predictable layout shared with Chi è?; 2rem wider than Chi è?'s because the measured 7-tile row needs 24rem; the board is height-bound, so the cards lose nothing | A flexible-width panel | In force |
| ZD4 | Oct 8 | Captions grow to 16px and 12px at `lg` | Phone sizes are hard to read at laptop distance; the longest pinyin fits the smallest desktop card | not recorded | In force |
| ZD5 | Oct 8 | The panel shows `sheetFor()`'s content, with grouped questions and Clear and Ask moved to the actions at `lg` | One source of truth for each phase; the moved buttons never scroll away and free 56px | not recorded | In force |
| ZD6 | Oct 8 | Level 1 questions grouped by verb in three columns | All 14 fit without scrolling, and the grouping teaches 是, 有, 在 | not recorded | In force |
| ZD7 | Oct 8 | Level 2 type-to-find with pinyin or an IME, no rating change | How Chinese is typed on a computer; producing pinyin from meaning is the recall the `produce` card measures | not recorded | In force |
| ZD8 | Oct 8 | A round log in the panel, newest first, shared with round end | The laptop has room; rereading correct Chinese every turn helps, and the history helps reasoning about the board | not recorded | In force |
| ZD9 | Oct 8 | Word glosses on resolved text only, without English while a rating is pending | Lookup is how desktop readers learn; English during a pending rating would make the rating meaningless | not recorded | In force |
| ZD10 | Oct 8 | Single-key shortcuts with English mnemonics, `zh.md` 8.3's keys plus `a`, `/`, `l`, Backspace | Fast play with both hands on the keyboard; the UI chrome is English | not recorded | In force |
| ZD11 | Oct 8 | `p` works in every Level 2 phase | Pinyin shows on the CPU's question, the answers and the log too | not recorded | In force |
| ZD12 | Oct 12 | `e2e/zh/desktop.spec.ts` runs on the desktop projects only; the older `e2e/zh` specs stay phone-only | The older specs were written for the phone's sheet and tabs (PLAY-038 pointed them at `/zh`); the desktop file covers the same ground at desktop size, as Chi è?'s does | not recorded | In force |
| ZD13 | Oct 8 | 👤 Built before launch, in Sprint 4 | The owner's choice; `zh.md` success criterion 1 already promises the laptop at launch | not recorded | Done |
| ZD14 | Oct 8 | If must-fix desktop findings remain on launch day, `/zh` launches with the desktop layout off (route widths back to `lg:max-w-md`) | A one-line fallback; the phone layout is the tested baseline | not recorded | Unused: no launch |
| ZD15 | Oct 8 | `a` asks, replacing `zh.md` 8.3's "Enter in the tray" | Enter on a focused tile already adds or removes it; Enter on the empty find field also asks | Enter in the tray | In force |
| ZD16 | Oct 13 | A committed IME phrase that is exactly a run of tiles adds them all | An IME's unit is the phrase; "No word matches" for a correct sentence would turn away the learners the find field invites. Nothing is parsed, so it is not Level 3 | not recorded | In force |
| ZD17 | Oct 13 | At Level 2 the round log is closed during `playerTurn`, opened on request | An always-open log shows the question about to be built, and the `produce` rating would measure copying. Decided for the owner on 2026-10-13, to be confirmed | Log always open | Built, awaiting your confirmation |
| ZD18 | Oct 13 | Feedback for two or more mistakes may make the Level 2 phase area scroll at 1024 × 640 | Measured: the builder is 318px and one mistake's feedback brings it to 362px, inside 378px; three mistakes need 431px. Shrinking the tiles below 44px to fit the rare case would cost every turn | Tiles smaller than 44 px | In force |
| ZD19 | Oct 13 | CardDetail shows no attribute list at `lg` | v0.1 asked for the attributes in Chinese with pinyin. Words beside the picture label it, and the learner is rated on recognising those words when the CPU asks about their card. `zh.md` 3.5 keeps the detail view text-free for the same reason. Decided for the owner on 2026-10-13, to be confirmed | Attribute list in Chinese with pinyin | Built, awaiting your confirmation |
| ZD20 | Oct 15 | 👤 Your card is bigger within the 56px bar, and a larger copy heads the side panel on screens at least 800px tall (#131), as DS DD15 | At 1024 × 640 the panel has no room for it (ZS 6.3), and a taller bar would shrink every board card. Decided by the owner on 2026-10-15 | not recorded | In force |
| ZD21 | Oct 15 | 👤 "What you know" is the first tab of the panel's section under the phase area, before the round log, and is not closed at Level 2 | The learner's own findings are what narrow the board; facts are statements, not questions the learner could copy, so ZD17's reason does not apply. Decided by the owner on 2026-10-15 (#132) | not recorded | In force |

## 14. Chi è stato? decisions

Source: [`docs/games/it-giallo.md`](docs/games/it-giallo.md), decision log.

| Id | Date | Decision | Why | Other options | Outcome |
|---|---|---|---|---|---|
| GD1 | Oct 15 | The giallo is a second game inside the `it` module, at `/it/giallo`, not a new language or a registry layer | Same learner, same lexicon rules, same Progress; the smallest change to the platform contract that works. A registry-level game list waits for a third game | A new language, or a list of games in the registry | Built, hidden as Coming soon |
| GD2 | Oct 15 | Level and FSRS cards are shared with Chi è? per language | A learner has one Italian level; Progress should show all their Italian words in one place | not recorded | In force |
| GD3 | Oct 15 | Separate content version and saved-round key per game | A giallo content change must not discard a Chi è? round, and two saved rounds can coexist | not recorded | In force |
| GD4 | Oct 15 | `che cosa`, `cosa` and `che` are one lemma and all accepted | All three are standard; rejecting one would mark real Italian wrong (as Chi è? D25) | not recorded | In force |
| GD5 | Oct 15 | Unelided `dove era`, `come è` are accepted with no slip | Both spellings are correct; the elided one is shown as the usual form | not recorded | In force |
| GD6 | Oct 15 | Agreement and `qual'` errors are slips; missing prepositions and bad elision are rejections | Slips keep the question meaningful, as Chi è?'s adjective agreement; a missing preposition changes the meaning (`Chi è questo ombrello?` asks who the umbrella is) | not recorded | In force |
| GD7 | Oct 15 | The theme is a theft, not a murder | A1 content for adults on a casual game; a theft keeps the tone light and the vocabulary concrete | A murder | In force |
| GD8 | Oct 15 | 15 questions per case; invariants require a 10-question solution | Tension without a CPU opponent, with 5 questions of slack for wrong turns | not recorded | Built for 1 case |
| GD9 | Oct 15 | A wrong accusation closes the case | The accusation is the point of the game, as a wrong guess in Chi è? (D3); a confirm sheet prevents taps by mistake | not recorded | In force |
| GD10 | Oct 15 | Hand-written cases with seeded casting, hiding place and slot | Every sentence is reviewed by a person, and replays still differ; fully generated cases would produce unreviewed Italian | Fully generated cases | 1 of 3 cases written |
| GD11 | Oct 15 | Questions use formal *Lei*, third person singular | One verb form for every question, so the learner's attention stays on the question word; *Lei* is also what a detective would use | not recorded | In force |
| GD12 | Oct 15 | Recognition comes from the inspector's multiple-choice questions, capped at `hard` | Without a CPU opponent asking, the learner still has to read question words; guess-proofing as Chi è? | not recorded | In force |
| GD13 | Oct 15 | The giallo casts Chi è?'s 24 characters; story roles and jobs are cast separately | No new art, and a replay never ties the culprit to a job | not recorded | In force |

## 15. After the build: the December review

The [relaunch review](docs/reviews/2026-12-relaunch.md) (Dec 7, PR 166) changed no app code.

```mermaid
flowchart TD
    found["Dec 7: built, never launched"] --> paused(["👤 Stay paused"])
    paused -.->|if picked up| s1["1. Put on parlaplay.games, redirects"]
    s1 --> s2["2. Sign-in email from parlaplay"]
    s2 --> s3["3. Auto-deploy"]
    s3 --> s4["4. Cookieless analytics, link previews"]
    s4 --> s5["5. Three playtests"]
    s5 --> money{"One way to<br/>make money<br/>(undecided)"}
    money --> m1["Sell the workbook<br/>(see the licence problem, 16)"]
    money --> m2["parlaplay Plus"]
    money --> m3["Class licences"]
```

| Date | Decided | Why | Other options | Source |
|---|---|---|---|---|
| Dec 7 | 👤 Leave parlaplay paused. Asked whether a chat should do the launch steps, you answered "its paused I think", then "Leave it paused" | not recorded | Do launch steps 1 to 4 | chat "Chat management and orchestration" |
| Dec 7 | 👤 Redirect `chie.` plainly; skip the handoff page. Your answer was "I guess" | No old players to carry over | Deploy the handoff page | same chat, review |
| Dec 7 | 👤 No tip jar: you answered "not yet" | not recorded | A Ko-fi link at round end | same chat |
| Dec 7 | Leave Chi è stato? until Italian players show up (recommended in the review) | It is the best candidate for something paid, once there are players | Finish it now | review |
| Dec 7 | Finish 9 issues, fold 5, close 12, leave 2 for later | Much was overtaken by the build | not recorded | review, done Dec 18 |
| Dec 18 | 👤 Confirm the pause: "Still paused" | not recorded | not recorded | chat "parlaplay: take stock" |
| Dec 18 | 👤 "Close the issues and delete the merged branches". 17 issues closed, then all branches but `main` | Tidying up. Deleting the 3 backup branches too was Claude's reading of the request; the 10 workbook PDFs were copied out first | Keep them | chat "parlaplay" |
| Dec 19 | 👤 "Yes, close the epics and milestones" (12 epics, Sprints 1 to 5) | Their cards were done or dropped | Leave them open | chat "parlaplay" |

Making money is **not decided**. The review ranked: sell the workbook (about a day), a paid Plus tier (2 to 3 sprints), class licences for teachers (3 or more sprints). Places proposed for first players: language-learning subreddits, HSK study groups, Italian classes and institutes, language-exchange apps, short videos, and one Show HN or Product Hunt post after fixes. None has been done.

## 16. Open questions and mismatches

Things worth your answer or a fix if the project resumes. Rows 3 and 4 were fixed on Dec 28; the others are unchanged.

| # | What | Why it matters |
|---|---|---|
| 1 | **Selling the workbook clashes with its licence.** The review suggests selling it; the source book is CC BY-NC 4.0 ("NC" = no commercial use) | Selling an adaptation needs the authors' permission |
| 2 | The privacy note does not mention the workbook or Google Fonts | The workbook loads fonts from Google, which sees the visitor's IP address, and it syncs progress to accounts |
| 3 | The platform decision log still says D9 handoff, D10 keep 6 months, D20 launch Nov 13 | Partly fixed: D24 logs the Dec 7 choice to skip the handoff. D20 still gives the old launch date |
| 4 | README says "launching Friday November 13, 2026" | Fixed: the README now says the project is paused |
| 5 | ZD17 (round log closed at Level 2) and ZD19 (no attribute list on desktop) | Recorded as decided for you, to be confirmed |
| 6 | Outside review of the Italian and the Chinese | No completed review is recorded. The Chi è stato? packet asked for a reply by Dec 2; no reply is recorded |
| 7 | Some spec notes are still `TBD:` for the reviewer, such as whether `quale è` is accepted | Affects what the game marks as right |
| 8 | How many players and how much money would count as success, and by when? | Never answered |
| 9 | Platform spec still marked "v0.3 draft"; no sprint reviews, git tags or filled-in retro | The process in section 9 was not fully followed |
| 10 | `package.json` still names the project `chi-e` | Cosmetic leftover |
| 11 | Merging to `main` deploys nowhere (Workers Builds not connected) | Issue 26 |
| 12 | Why were Supabase, Zustand, React and others chosen, and what else was considered? | Marked "not recorded" in section 7; the December chats do not say either |

## 17. Planned but not built

| Where | Items |
|---|---|
| Platform | A third language, a shared engine package, a cross-language dashboard, translated interface, in-app account deletion, Google sign-in |
| Chi è? | Free typing (Level 3), audio (Level 4), AI explanations, multiplayer, colour-blind mode, offline play, themed decks, Easy computer, championship mode, flashcard review |
| 谁？ | Audio, typed input, A-not-A questions (是不是), an HSK 2 deck with faces, grammar practice cards, traditional characters |
| Desktop | Tablet layout, custom shortcuts, progress charts, screenshot regression tests, drag and drop, resizable panel |
| Chi è stato? | Migration 3, Progress view, cases 2 and 3, end-to-end tests, playtest, launch, then more and daily cases |
| Launch | Deploy, redirects, sender email, real-phone check, second migration (drops compatibility defaults), archive the two old repositories |

Sources for this section: the "future work" part of each spec, and the relaunch review.

## Notes from the chats archived on December 31, 2026

- **Privacy note wording for analytics** (you, Dec 30: "the analytics wording is good"): "We count visits with Cloudflare Web Analytics, which uses no cookies and doesn't follow you to other sites." The exact full text is on board card `pp-analytics`. The analytics site itself is not created or approved yet.
