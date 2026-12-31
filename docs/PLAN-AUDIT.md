# Long-term plan audit

Audited December 31, 2026. Sources: the project board's plan (written December 7) and cards, this repository, its issues, pull requests and milestones, and read-only DNS and web checks made the same day. Nothing was deployed, and no card, plan or issue was changed.

This repository is public, so business targets and pricing stay off this page.

## Update, December 31

The counts and tables below are the board as audited. Afterwards the owner approved running the playtests now, on the playtest site, and adding the proposed cards. Eight were added (all but the payment build card, which waits for `pp-money`), and `pp-playtests` moved to Waiting on the owner. The board now has 19 cards: 15 open, 4 done. Of the 13 plan steps, only building the payment option has no card. Sending the invites is the owner's step, and none has been sent.

## Summary

- **The project is still paused** (since December 7), and `parlaplay.games` still has no address record.
- **11 cards: 7 open, 4 done.** Of the 7 open, 6 are up next and 1 waits on the owner. 2 belong to Claude and 5 to the owner.
- **The plan has 13 steps: 2 done, 7 carded, 4 with no card.**
- **The cards stop at three playtests and draft posts.** No card covers the week after launch, choosing where to find players, counting players, or building a way to make money.
- **The games are built. The plan is blocked on launch, not on code.** Chi è stato?, the second Italian game, is about two thirds built and parked on purpose.
- **Two gaps the plan does not show:** nothing planned can count guest players, and the specs and issues still describe a handoff page that was dropped.

```mermaid
flowchart LR
    stock["Take stock<br/>2 done, 1 carded"] --> launch["Launch<br/>5 carded, 1 missing"]
    launch --> users["Get users<br/>1 carded, 2 missing"]
    users --> money["Make money<br/>1 missing"]
    launch -.->|cards end here<br/>except the draft posts| stop(["no cards"])
```

## Plan against cards and repository

| Phase | Step | Owner | State | Evidence |
| --- | --- | --- | --- | --- |
| Take stock | Review open issues and Giallo branches | Claude | **Done** | [Relaunch review](reviews/2026-12-relaunch.md), PR #166 |
| Take stock | Close issues, delete merged branches | Owner | **Done** (December 18) | 11 issues open, 82 closed |
| Take stock | Decide how it makes money | Owner | Carded: `pp-money` | Undecided |
| Launch | Put it on `parlaplay.games` with redirects | Claude | Carded: `pp-deploy` | Not started: `wrangler.jsonc` still names `chie.parlaplay.games` |
| Launch | Sign-in email sender, real phones | Owner | Carded: `pp-email` | Template is in the repo. No MX record, so no address at the domain receives mail |
| Launch | Connect Workers Builds | Owner | Carded: `pp-autodeploy` | A push to `main` runs CI only |
| Launch | Analytics, privacy note, link previews | Claude | Part built, carded: `pp-analytics` | Previews merged (PR #170). The privacy note still says there are no analytics |
| Launch | Three playtests | Owner | Carded: `pp-playtests` | [Findings log](playtest.md) is empty |
| Launch | A week later: migration 2, archive the old repos | Claude | **No card** | Issues #66 and #67 are open. Migration 2 is not written |
| Get users | Pick where to find players | Owner | **No card** | The review lists candidate places. None chosen |
| Get users | Draft posts and a demo video | Claude | Carded: `pp-posts` | No draft or video in the repo |
| Get users | Track weekly players and sign-ups | Claude | **No card** | Nothing built |
| Make money | Build the payment option | Claude | **No card** | Waits for `pp-money` |

Phases with no open card: **Make money**. **Get users** has only `pp-posts`, and the "week after" half of **Launch** has none.

Done cards: `pp-restart` (where the project stands), `pp-tidy` (issues and branches), `pp-review` (relaunch review) and `pp-decisions-doc` ([DECISIONS.md](../DECISIONS.md)).

## How detailed the cards are

No open card has a brief. Only `pp-playtests` has dates, and they are proposals.

| Card | Detail | What is missing |
| --- | --- | --- |
| `pp-deploy` | High: steps, checks, open questions | A rollback step. The DNS records the redirects need (the runbook lists them for `shei.` and `www.`; `chie.` will need one too once it leaves the Worker) |
| `pp-email` | High | Nothing needed to start |
| `pp-autodeploy` | High | Says PR #169 is not merged. It was, on December 29 |
| `pp-playtests` | Good: testers, kit, proposed dates | Who to ask. Invites are proposed for January 1, the day after this audit |
| `pp-analytics` | Good | No separate item for Claude's part (privacy note, `e2e/privacy.spec.ts`, three specs). Says PR #173 is not merged. It was, on December 31 |
| `pp-money` | Good: options and a recommendation | Waits for an answer |
| `pp-posts` | **Thin:** one line | Which communities, what each post needs, video length, what counts as done |

## Stale or contradictory

1. **The handoff page.** Decision D24 (December 7) drops it, but the platform spec still requires it (success criterion 4, sections 5.3 and 10.3, the day 16 milestone), and so do issues #63 and #65.
2. **[The launch runbook](launch-runbook.md)** is dated November 13, deploys the handoff page and expects one pending migration. There are two: languages and workbook progress.
3. **When migration 2 runs.** The plan and review say a week after launch. The spec says at least 14 days after (5.2, D8), and issue #66 asks for 7 days with no sync from the old app.
4. **Playtest size.** The review and card say two Chinese learners and one Italian. Issue #53 and [playtest.md](playtest.md) ask for at least three HSK 1 learners and one Chi è? player.
5. **Milestones.** All five are closed, with the 11 open issues still in them and every due date past. #62 and #64 depend on issues closed as not planned or folded elsewhere.
6. **[ITERATION-LOG.md](ITERATION-LOG.md)** shows PR #173 as open and does not list PR #174. Both merged on December 31.
7. **Branches.** Eight merged branches have piled up on GitHub since the December 18 tidy.

## Gaps the plan does not cover

- **Counting players.** People can play without signing in, and a guest's progress stays in the browser. Cloudflare Web Analytics counts visits, and as far as I know it has no custom events (not checked). So "people who finished a round", the review's own measure, cannot be counted by anything planned. Sign-ups can be counted in Supabase. This needs a decision before launch, and a privacy note change if rounds are counted.
- **Privacy note.** It does not mention the workbook or Google Fonts ([DECISIONS.md](../DECISIONS.md) section 16). No card.
- **Outside review of the Italian and Chinese.** None is recorded. Playtesters may catch some errors, but learners are not reviewers.
- **Tracked local state.** 15 files under `.wrangler/` are committed although `.gitignore` lists the folder. Their tables are empty, so this is clutter rather than a leak.
- **Windows tests.** 62 tests fail on a CRLF checkout ([OVERVIEW.md](OVERVIEW.md)). CI on Linux passes. No card.

Checked and unchanged: `chie.parlaplay.games` answers and is still the old Chi è?, the playtest site answers, and `www.` and `shei.` do not exist. Not checked: sign-in, whether the staging database is awake, and the test suites (not rerun).

## Next planning stages

| Stage | Starts when | Ends when |
| --- | --- | --- |
| 0. Get ready while paused (no account changes) | Now | The documents match the decisions, and the playtests have run or been deferred |
| 1. Launch | The pause is lifted | Both games and sign-in work on `parlaplay.games` on real phones |
| 2. Settle | A week or two after launch | Migration 2 applied, old repos archived |
| 3. Get users | Stage 1 done | Players can be counted and the first posts are out |
| 4. Money | Enough players to judge | A decision, then one build card |

## Proposed cards

Approved and added on December 31, except the stage 4 card.

| Stage | Proposed card | Owner | Done when |
| --- | --- | --- | --- |
| 0 | Bring the spec, runbook and open issues into line with D24 | Claude | No document or open issue asks for the handoff page; the runbook lists both migrations, the DNS records and a rollback; issue #53 and the playtest kit name the agreed tester mix |
| 0 | Decide what to count and how | Owner | A written choice: visits and sign-ups only, or also finished rounds |
| 0 | Update the privacy note for the workbook and Google Fonts | Claude | PR merged |
| 1 | Add analytics to the privacy note, specs and e2e test | Claude | Merged with the analytics site's launch, using the approved wording |
| 2 | Apply migration 2 and archive the old repos (#66, #67) | Claude | Compatibility test removed, both repos archived |
| 3 | Pick where to find players | Owner | Two or three places chosen, their self-promotion rules read |
| 3 | Count players weekly | Claude | A weekly number appears without hand work, using the choice from stage 0 |
| 4 | Build the chosen way to make money | Claude | Added only after `pp-money` is answered |
| Any | Stop tracking `.wrangler/` | Claude | Folder untracked, CI green |

Not proposed: finishing Chi è stato?. The plan parks it until there are Italian players.
