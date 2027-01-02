# parlaplay: iteration log

Reasons for individual choices are in [DECISIONS.md](../DECISIONS.md) and the specs' decision logs. The table of pull requests below lists every one; a pull request's title says what was tried and "merged" is its result.

## Phases

| Dates (2026) | What was tried | Result | Decision and why |
| --- | --- | --- | --- |
| October 6 | Spec, backlog and the first Chi è? build | Working game | 6-digit email code instead of magic link (links open in another app); no audio or offline play |
| October 7 to 13 | 谁？, merging both games into one repository and database, desktop layouts, handoff page, accessibility | Built and tested | One repository because two sites would mean two logins |
| October 7 to November 19 | Hover preview to zoom a card (350 ms, moved, then 700 ms) | Still got in the way | Replaced with a magnifying-glass button (PR #164) |
| October 15 to November 9 | Chi è stato?, a second Italian game; the workbook; a home page listing every game | Game about two thirds built; workbook live in the build | `/` shows every game, since a language has more than one |
| November 13 | Planned launch | Missed; reason not recorded | |
| December 7 | Relaunch review (PR #166) | Built and working, never deployed | Paused; skip the handoff page because there are no players to protect; no tip jar yet |
| December 18 | Closed issues, deleted merged and backup branches | Only `main` kept; workbook PDFs kept outside the repository | The backups held PDFs in a public repository |
| December 28 to 29 | Decisions document, shared-link description and picture, Windows script paths, unlinked the domain | Merged, PRs #167 to #172 | `parlaplay.games` stays unlinked until it launches |
| December 30 | Analytics wording approved | Not applied yet | Waiting for the deploy |
| December 31 | Notes from archived chats (PR #173, open when this was written); this overview, log and screenshots | Documentation only | You asked for documentation of every project |

## The screens on December 31, 2026

From the screenshots taken for the overview.

![Game picker on a phone](screenshots/picker-phone.png)

*Game picker on a phone.*

![Chi è? on desktop](screenshots/it-play-desktop.png)

*Chi è? on desktop.*

![谁？ on desktop](screenshots/zh-play-desktop.png)

*谁？ on desktop.*

![The workbook](screenshots/quaderno-desktop.png)

*The workbook.*

## Every pull request

| Date | PR | Result | What |
| --- | --- | --- | --- |
| 2026-10-07 | #68 | merged | Paper trace and spec v0.3; parlaplay.games confirmed |
| 2026-10-07 | #69 | merged | Merge Chi è? and Shéi into one repo (PLAY-011, PLAY-012, PLAY-013) |
| 2026-10-08 | #70 | merged | Play each language under /{code}, loaded on first visit (PLAY-015, PLAY-016, PLAY-019) |
| 2026-10-08 | #71 | merged | Desktop nav's Play goes to the game before starting a round |
| 2026-10-08 | #72 | merged | Keep each language's progress and level apart, and add migration 1 (PLAY-020, PLAY-021) |
| 2026-10-08 | #73 | merged | Language data, migration 1, and one save-guest prompt (PLAY-020, PLAY-021, PLAY-025) |
| 2026-10-08 | #74 | merged | Language data, migration 1, and one save-guest prompt (PLAY-020, PLAY-021, PLAY-025) |
| 2026-10-08 | #75 | merged | Keep levels and the last language with the account (PLAY-023) |
| 2026-10-08 | #76 | merged | Test that each language sees only its own rows (PLAY-026) |
| 2026-10-08 | #77 | merged | Keep levels and the last language with the account (PLAY-023) |
| 2026-10-08 | #78 | merged | Merge both games into parlaplay with per-language data (PLAY-011 to PLAY-026) |
| 2026-10-08 | #79 | merged | Run Chi è?'s pinned sync code against the migrated schema (PLAY-024) |
| 2026-10-08 | #80 | merged | Add a playtest build on its own Worker, and the playtest kit (PLAY-040) |
| 2026-10-08 | #82 | merged | Fix the first findings on the playtest build |
| 2026-10-08 | #83 | merged | Show the hover preview over the card, not beside it (DS 7.2) |
| 2026-10-08 | #94 | merged | Show the parlaplay logo top left on every screen (PLAY-064, PLAY-065) |
| 2026-10-09 | #95 | merged | Plan the Shéi desktop version (PLAY-057) |
| 2026-10-10 | #106 | merged | Record the Shéi desktop issues in the GitHub state (PLAY-057) |
| 2026-10-13 | #107 | merged | One Settings section per language, and the Progress language switch (PLAY-028, PLAY-029) |
| 2026-10-13 | #108 | merged | Build /import: bring a Chi è? player's device data over (PLAY-035) |
| 2026-10-13 | #109 | merged | Add the chie.parlaplay.games handoff page, tested end to end (PLAY-036, PLAY-037) |
| 2026-10-13 | #110 | merged | Make the privacy note cover every language (PLAY-030) |
| 2026-10-13 | #111 | merged | Write the platform e2e suite, and run Shéi's specs against /zh (PLAY-038) |
| 2026-10-13 | #112 | merged | Switch the sign-in email to parlaplay in the repo (PLAY-031) |
| 2026-10-13 | #113 | merged | Tag every Sentry event with its language (PLAY-034) |
| 2026-10-13 | #114 | merged | Paper-trace the Shéi desktop spec and fold the fixes in as v0.2 (PLAY-066) |
| 2026-10-13 | #115 | merged | Stop a held Enter from confirming a guess and starting the next round |
| 2026-10-13 | #116 | merged | Rewrite the README for parlaplay (PLAY-048) |
| 2026-10-13 | #117 | merged | Draft the launch-hour runbook (PLAY-046) |
| 2026-10-13 | #118 | merged | Check 44 px touch targets on the picker, not-found and /import (PLAY-039) |
| 2026-10-13 | #119 | merged | Move the shared desktop parts into src/core (PLAY-058) |
| 2026-10-13 | #120 | merged | Lay out Shéi's game for desktop: board, side panel, mouse and board keys (PLAY-059, PLAY-060) |
| 2026-10-13 | #121 | merged | Lay out Shéi's Home and Progress for desktop (PLAY-062) |
| 2026-10-13 | #122 | merged | Group Level 1's questions by verb at desktop size (PLAY-067) |
| 2026-10-13 | #123 | merged | Add the round log to Shéi's desktop panel and round end (PLAY-068) |
| 2026-10-13 | #124 | merged | Show word glosses on hover in Shéi's desktop text (PLAY-069) |
| 2026-10-13 | #125 | merged | Build Level 2 type-to-find for Shéi's desktop builder (PLAY-070) |
| 2026-10-14 | #126 | merged | Add Shéi's keyboard shortcuts and arrow-key navigation (PLAY-061, PLAY-071) |
| 2026-10-14 | #127 | merged | Check Shéi's desktop screens with axe, and fix what it found (PLAY-063) |
| 2026-10-14 | #128 | merged | Run axe over Chi è? and the shared screens, and fix what it found |
| 2026-10-14 | #129 | merged | Add a sheet for the Shéi desktop manual pass (PLAY-072) |
| 2026-10-15 | #134 | merged | Show the round-end sign-in nudge to guests only |
| 2026-10-15 | #135 | merged | Wait longer before the card hover preview shows |
| 2026-10-15 | #136 | merged | Make the "You are" card bigger and easier to see |
| 2026-10-15 | #137 | merged | Spec Chi è stato?, a second Italian game, and plan it (PLAY-076) |
| 2026-10-15 | #138 | merged | Write case 1 of Chi è stato? and its Italian review packet (PLAY-079, PLAY-077) |
| 2026-10-15 | #139 | merged | Show what you've found out about the secret character |
| 2026-10-15 | #140 | merged | Fix the flaky Shéi keyboard-only e2e rounds |
| 2026-10-15 | #141 | merged | Give each game its own id, saved round and content version (PLAY-081) |
| 2026-10-15 | #142 | merged | Add the giallo content schemas and lexicon (PLAY-083) |
| 2026-10-16 | #143 | merged | Land the giallo content schemas and lexicon on main (PLAY-083) |
| 2026-10-16 | #144 | merged | Build the case solver and content invariants (PLAY-084) |
| 2026-10-16 | #145 | merged | Build the giallo engine's start, step and transitions (PLAY-085) |
| 2026-11-03 | #147 | merged | Add the Tutt* a tavola! workbook page at /quaderno |
| 2026-11-02 | #148 | merged | Make / a home page listing every language and game |
| 2026-11-01 | #149 | merged | Validate questions and give question-word feedback (PLAY-086) |
| 2026-11-01 | #150 | merged | Add the inspector's questions to the engine (PLAY-087) |
| 2026-11-02 | #151 | merged | Emit giallo ratings and slips into the review log (PLAY-089) |
| 2026-11-03 | #152 | merged | List the giallo on Italian Home, with its lazy routes (PLAY-088) |
| 2026-11-03 | #153 | merged | Link the workbook from the home page |
| 2026-11-03 | #154 | merged | Save workbook progress to the account, with best scores and a reset |
| 2026-11-04 | #155 | merged | Build the giallo's case list and case screen (PLAY-091) |
| 2026-11-04 | #156 | merged | Build the giallo's Level 1 question picker (PLAY-092) |
| 2026-11-04 | #157 | merged | Build the giallo's notebook and inspector sheet (PLAY-094) |
| 2026-11-09 | #158 | merged | Build the giallo's accusation and case end (PLAY-095) |
| 2026-11-09 | #159 | merged | Add Chapters 4–6 to the Tutt* a tavola! workbook |
| 2026-11-10 | #160 | merged | Build the giallo's Level 2 question builder (PLAY-093) |
| 2026-11-10 | #161 | merged | Lay out the giallo for desktop and keyboard (PLAY-097) |
| 2026-11-10 | #162 | merged | Add house games to Chapter 5, and use every Chapter 1–5 vocabulary word in a game |
| 2026-11-21 | #163 | merged | Add three games to the workbook's Chapter 6 |
| 2026-11-21 | #164 | merged | Replace the Guess Who hover preview with a zoom button |
| 2026-11-21 | #165 | merged | Fix the React warning on board cards, and a flaky workbook test |
| 2026-12-08 | #166 | merged | Add the December relaunch review |
| 2026-12-29 | #167 | merged | Add the illustrated decisions document |
| 2026-12-29 | #168 | merged | Record the pause and the skipped handoff page in the docs |
| 2026-12-29 | #169 | merged | Fix the Workers Builds setup steps in the README |
| 2026-12-29 | #170 | merged | Add a description and preview picture for shared links |
| 2026-12-29 | #171 | merged | Fix script paths on Windows |
| 2026-12-29 | #172 | merged | Unlink parlaplay.games until it launches |
| 2026-12-31 | #173 | open | Record notes from archived chats |

Dates are when each was merged (UTC). Commits pushed without a pull request are in the git history.

## December 31, 2026: long-term plan audit

**Tried:** compared the project board's plan and cards with the repository, its issues, pull requests and milestones, and made read-only DNS and web checks. Result and diagram: [PLAN-AUDIT.md](PLAN-AUDIT.md). Nothing visual changed, so there are no screenshots.

**Happened:** 11 cards (7 open, 4 done). Of 13 plan steps, 2 are done, 7 carded and 4 have no card. The spec, runbook and two issues still describe the handoff page that D24 dropped. Nothing planned can count guest players. The test suites were not rerun.

**Decided:** write findings only. Fixing the stale documents, issues and cards was turned down for this change, because the audit was asked to leave the board and plan alone and one change does one thing. Business targets and pricing are left out because the repository is public.

**Next:** the owner answers whether to lift the pause and which proposed cards to add.

## December 31, 2026: audit follow-up

**Tried:** added the proposed cards to the board through its script and recorded the owner's answers on two cards. **Happened:** 8 cards added, `pp-playtests` moved to Waiting on the owner. The move failed once because the board file was in use; a retry worked. **Decided:** run the playtests now on the playtest site; no payment build card until the money question is answered. The plan file was left as it was. Nothing was deployed and no invite was sent. **Next:** the owner sends the invites; the playtest site needs a redeploy first, which is not approved yet. Nothing visual to picture.

## December 31, 2026: playtest redeploy, waiting on sign-in

**Tried:** the owner approved redeploying the playtest site from `main`. **Happened:** `pnpm deploy:playtest` needs the Supabase CLI, which is not installed, so the build was run with the staging project's public key, read from the live playtest site. The build passed and the staging sign-in service answered. The deploy did not run: Wrangler is not signed in. **Next:** the owner signs in with `wrangler login`, then `wrangler deploy -c wrangler.playtest.jsonc`. Nothing has changed on the live playtest site, so there is nothing to picture.

## December 31, 2026: playtest site redeployed

**Tried:** after the owner signed in to Cloudflare, deployed the build of `main` to the playtest Worker only. **Happened:** 69 files uploaded, version `5850b0e3-e687-4110-8503-85f6d4bf1bf0`. `/`, `/it`, `/zh`, `/quaderno/` and `/privacy` answered 200. A guest round of each game took one question and answered it, with no console errors. Not checked: the sign-in email, sync, a real phone. The production site and `chie.parlaplay.games` were not touched. **Next:** the owner tries the sign-in email once and sends the invites.

| 谁？ home, phone width | Chi è? home, phone width |
| --- | --- |
| ![谁？ home after the redeploy](screenshots/playtest-redeploy-zh.png) | ![Chi è? home after the redeploy](screenshots/playtest-redeploy-it.png) |

## December 29, 2026: link preview (PR #170), noted from the chat

**Decided:** the link description does not say "free", because how parlaplay makes money was still undecided. Analytics was left to a later change.

**Seen, not fixed:** three Chi è stato? browser tests are unreliable in WebKit. A reload test failed in one CI run and passed on rerun; two others were marked flaky in the same run. **Next:** look at them when work on Chi è stato? resumes. Nothing new to picture (the preview picture is `public/link-preview.png`).
