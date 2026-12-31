# parlaplay: overview

The other documents go deeper: [README](../README.md) (run, test, deploy), [DECISIONS.md](../DECISIONS.md) (every decision), [spec.md](spec.md) (the platform), [reviews/2026-12-relaunch.md](reviews/2026-12-relaunch.md) (what is left to launch). This page is the short picture and the current state.

## What it is and why
Small guessing games for people learning a language, on one site with one login: **Chi è?** (Italian, A1 to A2) and **谁？** (Chinese, HSK 1), plus an Italian workbook and a part-built second Italian game, **Chi è stato?**. Every question you ask or answer is in the language you are learning, and gets checked.

**The project is paused** (since December 7, 2026). `parlaplay.games` has not launched.

## Set up and run
Needs Node 24 or newer and pnpm 12.9.1. Checked December 31, 2026 with Node 26 and `npx pnpm@12.9.1`:

```bash
npx -y pnpm@12.9.1 install --frozen-lockfile
npx -y pnpm@12.9.1 dev            # http://localhost:5173 (not re-checked)
npx -y pnpm@12.9.1 build          # passed
npx -y pnpm@12.9.1 exec vite preview
npx -y pnpm@12.9.1 check:bundle   # /languages 147.8 KB of 150, /it 195.9 of 250, /zh 200.9 of 250
```

Sign-in and sync need a Supabase (see the README). Without one the games work as a guest.

## How the parts fit
`src/core/` is shared (language registry, shell, storage, sync, accounts); `src/languages/it` and `src/languages/zh` each hold a pure TypeScript game engine, JSON content, screens and a round store; `supabase/` holds the schema; `handoff/` is the page for old Chi è? players. A tap goes to the engine's `step(state, action, content)`, the new state is drawn, progress is saved in the browser and, when signed in, synced to Supabase. The README has the full table and DECISIONS.md section 3 the diagrams.

## Settings
In the app: level, language settings such as pinyin, and account. For builds: the Supabase URL and publishable key and the Sentry DSN, as environment variables (README, "Deploying").

## Tests
`pnpm test` (Vitest, with PGlite for migrations), `pnpm test:e2e` (Playwright, four device profiles).

Results on December 31, 2026, `pnpm test` only:
- On a copy checked out with LF line endings: 2477 passed, 14 skipped, 1 failed under load (`giallo/engine/invariants.test.ts`), which passed when run alone (19 of 19).
- On a normal Windows checkout (CRLF line endings): 62 tests fail, because several compare files to LF text. CI runs on Linux.

The Playwright tests were not run for this overview.

## Screenshots
Taken December 31, 2026 from a production build of `main`, as a guest.

![Game picker on a phone](screenshots/picker-phone.png) ![Chi è? home on a phone](screenshots/it-home-phone.png) ![谁？ home on a phone](screenshots/zh-home-phone.png)

*Left to right: the game picker, Chi è? home, 谁？ home.*

![Chi è? on desktop](screenshots/it-play-desktop.png)

*A Chi è? round at Level 1.*

![谁？ on desktop](screenshots/zh-play-desktop.png)

*A 谁？ round, with pinyin over each question.*

![Italian progress page](screenshots/it-progress-desktop.png)

*Progress, before any round.*

![Workbook](screenshots/quaderno-desktop.png)

*The workbook at `/quaderno/`.*

![Privacy note](screenshots/privacy-desktop.png)

*The privacy note.*

Not captured: signed-in screens and sync (they need a Supabase), the sign-in email, and Chi è stato? (shown as "Coming soon").

## Current state
- Built: both games, sign-in and sync, desktop layouts, the handoff page, the workbook. Chi è stato? is about two thirds built.
- Not done: deploy to `parlaplay.games`, sign-in sender email, Workers Builds, cookieless analytics, playtests (none run).
- You approved the analytics wording on December 30; the analytics site itself is not created.

## Open questions
- How to make money. Selling the workbook needs the authors' permission (the source book is CC BY-NC 4.0).
- How many players and how much money would count as success, and by when.
- The privacy note does not mention the workbook or Google Fonts.
- More in DECISIONS.md section 16.

## Next steps (when unpaused)
Deploy to `parlaplay.games`, turn on the sign-in email, connect Workers Builds, add analytics, then three playtests. The order and sizes are in the relaunch review.
