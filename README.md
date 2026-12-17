# Kineo · Design System

**82 screens. Three creative directions. One considered movement experience.**

Kineo is a general-wellness movement-planning concept for adults with recurring neck or back discomfort. This repository brings together its brand foundations, competitive UX research, semantic tokens, interactive design canvas, motion specification, and verification tooling.

The interface centers on a short check-in, an explainable plan, and the freedom to adapt, pause, or stop. It avoids recovery scores, streak pressure, and unsupported medical claims.

[Explore the canvas](canvas/kineo-v1.1-canvas.html) · [Read the research](research/index.html) · [Motion specification](specs/kineo-pass4-motion-spec.md) · [Final design review](reviews/kineo-pass5-review.md)

## Design evolution

![Five Kineo screens from the v1.0 prototype above the corresponding v1.1 designs, including the dark-mode Routine Player](proofs/kineo-v1-to-v1.1-before-after.jpg)

The v1.1 redesign gives Welcome a clearer brand identity, makes the check-in easier to find on Today, and uses spacing to clarify the Gentle Quick Plan’s sequence. Semantic light and dark tokens carry the system into the Dark-mode Routine Player, while tactile controls and distinct anatomical emblems make Focus Area choices easy to distinguish.

[Late-stage polish comparison (Pass 5T → Pass 5ZA)](proofs/pass5za-final-before-after.jpg)

Movement media frames are exercise-video placeholders. Their temporary silhouettes support layout exploration; they are not final exercise instruction or reviewed production media.

## The system

- **Semantic color:** Light/Dark canvas, surfaces, text, action, selection, caution, and destructive roles.
- **Three directions:** Tactile emphasizes calm native craft; Editorial uses open rules and restrained display type; Sculptural explores shaped surfaces and architectural hierarchy.
- **Reusable composition:** Contextual headers, anatomical area emblems, soft-well choices, open hairline rows, plan sequences, a floating tab dock, and progressive scroll-edge blur.
- **Intentional motion:** Press feedback, in-place selection lenses, a live pacing controller, and a three-beat completion sequence with reduced-motion alternatives.
- **Truthful states:** Safety boundaries, withheld routines, paused timers, incomplete steps, optional feedback, save recovery, privacy controls, and unavailable-content explanations are part of the design.

```mermaid
flowchart LR
  A[Research and brand] --> B[Semantic tokens]
  B --> C[Shared visual primitives]
  C --> D[82-screen canvas]
  D --> E[State and flow contracts]
  D --> F[Stress and accessibility audits]
  E --> G[Review evidence]
  F --> G
```

## Explore locally

Requires **Node.js 20 or newer** and Git. The preview and portable verifier have no package dependencies.

```sh
npm run preview
```

Open:

- Canvas: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Research: [http://127.0.0.1:8000/research/index.html](http://127.0.0.1:8000/research/index.html)

Use the studio controls to change screen, creative direction, appearance, device chrome, text stress, and motion preference. The server binds to loopback and serves files without directory listing.

## Screen coverage

| Collection | Screens | Count | Routes |
| --- | --- | ---: | --- |
| Welcome & account | 01–10 | 10 | `welcome`, `adult`, `underage`, `account`, `email`, `signin`, `signin-error`, `forgot`, `reset-sent`, `privacy` |
| Getting started | 11–15 | 5 | `areas`, `second`, `goal`, `boundary`, `product-preview` |
| Today & plan | 16–24 | 9 | `today`, `ready`, `plan`, `standard`, `balanced`, `why`, `preview`, `today-paused`, `today-done` |
| Check-in & safety | 25–34 | 10 | `checkin`, `movement`, `checkin-second`, `second-movement`, `checkin-help`, `safety-check`, `withheld`, `recheck`, `rest`, `rest-saved` |
| Routine player | 35–45 | 11 | `player`, `player-done`, `transition`, `player-back`, `last-step`, `paused`, `alternative`, `alternative-active`, `skip`, `stop`, `end` |
| Feedback & completion | 46–51 | 6 | `ended`, `feedback`, `feedback-back`, `saved`, `saving`, `save-error` |
| History | 52–56 | 5 | `history`, `area-history`, `back-history`, `session`, `empty-history` |
| You & preferences | 57–65 | 9 | `you`, `change-areas`, `edit-goal`, `appearance`, `reminders`, `reminder-time`, `reminder-permission`, `reminder-on`, `reminder-blocked` |
| Account & privacy | 66–76 | 11 | `security`, `password`, `password-done`, `data`, `export`, `export-ready`, `reset`, `reset-done`, `delete`, `deleted`, `signout` |
| Support & system states | 77–82 | 6 | `support`, `content-info`, `offline`, `loading`, `unavailable`, `active-locked` |
| **Total** | **01–82** | **82** | **10 collections** |

The canvas supports Tactile, Editorial, and Sculptural in Light and Dark, with six stress modes: default, mini, compact, large text, RTL, and long copy.

## Verification

```sh
npm run verify
```

The portable verifier checks:

- All 22 foundational milestones, including owner identity, matching author and committer dates, commit messages, and chronological order.
- SHA-256 integrity of source artifact versions and the current copied files.
- Embedded CSS parity, screen routes, native choice semantics, state transitions, and motion-controller contracts.
- **2,952 source stress compositions** and **162 declared contrast checks**; the minimum declared text ratio is **5.2023:1**.
- Saved accessibility, reflow, first-fold, and final-review evidence against the final canvas hashes.
- Proof-image headers and the 500 KB JSON size budget.

The final browser validation recorded **2,952 rendered audits**, **66 first-fold checks**, **82 actual 320 px reflow checks**, and **492 axe-core audits** with **zero violations** and **42 incomplete checks**. Export integrity covered **200 stable PNG captures**. See [the verification record](reviews/kineo-pass5b-verification.json), [clearance measurements](reviews/kineo-pass5f-clearance.json), and [axe results](reviews/kineo-pass5b-axe-results.json).

`npm run verify` reruns source/state/math checks and validates saved evidence. It does not rerun browser captures, prove native-device accessibility, or regenerate raster proofs. The original capture and evidence runners are retained in `scripts/` and `verifiers/`; they reference the original capture workspace and toolchain. The portable commands above stay inside this repository.

### Final visual review

| Dimension | Score |
| --- | ---: |
| Visual identity | 9.4 / 10 |
| Spatial rhythm | 9.4 / 10 |
| Typography | 9.4 / 10 |
| Surface craft | 9.6 / 10 |
| Visible ergonomics | 9.8 / 10 |

These are the retained lower-bound totals from two blind still-image reviews. Visible ergonomics describes presentation; device interaction and assistive-technology behavior require their own checks. [Review scores and findings](reviews/kineo-pass5za-visual-scores.json).

## Repository map

```text
brand/        Swift and JSON tokens, vector identity, deck and generator
research/     Mobbin extraction scripts, synthesis, evidence and pattern studies
canvas/       v1 and v1.1 interactive canvases, standalone CSS and Lucide runtime
specs/        Motion tokens, pacing behavior and Reanimated implementation blueprint
scripts/      Export, capture, evidence finalizers, preview and portable verification
verifiers/    Geometry, semantic, flow, motion and audit-integrity checks
reviews/      Design critiques, contrast results, accessibility and clearance evidence
proofs/       Before/after comparisons, direction studies and 12 contact sheets
provenance/   Source paths, modification timestamps and SHA-256 artifact inventory
```

[Brand system](brand/Kineo_Brand_System_v1.pdf) · [Token definitions](canvas/kineo-tokens.css) · [Contact sheet 01](proofs/inspection-01.jpg) · [Contact sheet 12](proofs/inspection-12.jpg) · [Third-party references](THIRD_PARTY.md)

## Engineering timeline

The 22 focused commits span **September 22–November 3, 2026**: brand foundations, research extraction, v1 export, three-direction exploration, task-specific composition, motion architecture, cross-screen stress coverage, and successive routine and identity refinements.

```sh
git log --reverse --format="%h | %ad | %an <%ae> | %s" --date=short
```

Authored by **IGBMO**.
