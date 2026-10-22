# Kineo v1.1 — Pass 4 review

21 October 2026. **Implementation and source/state checks complete. Browser visual, accessibility and performance sign-off remains outstanding.**

## Delivered

- Updated standalone [canvas](kineo-v1.1-canvas.html) and [stylesheet](kineo-tokens.css). The embedded token block remains byte-for-byte equal to the standalone CSS after trimming.
- Added [motion/native handoff](kineo-pass4-motion-spec.md), including the full component Before/After table, exact motion vocabulary, native prerequisites and Reanimated 4.5.1 / expo-haptics TSX blueprints.
- Added [Pass 4 verifier](verify-kineo-pass4.cjs): fake-clock tests, real-handler VM checks, mounted DOM-contract doubles, CSS assertions, and an immutable production snapshot guard.
- Refined one old Pass 3B assertion from scale(.96) to scale(0.97), as explicitly required by Pass 4. Kept its reduced-motion guard and every other assertion. Pass 3A and Pass 3C scripts are unchanged.
- Existing Pass 3A primitive proof images were refreshed by its verifier. They are SVG-rendering proofs, **not** browser screenshots or Pass 5 screen exports.

All 82 routes, 15 native single-select groups, the stateful area checkbox group, six active routine stages, three directions, three appearance modes, device-chrome toggle, progress-edge blur layers and Today / History / You navigation remain.

## Skill-led opportunity gate

Apple Design and Emil Design Engineering informed immediate input response, stable chrome, meaningful continuity and restraint. Find Animation Opportunities was used as a read-only discovery/filter phase before implementation through Interaction Design. Animation Performance informed localized updates and avoidance of animated blur/shadows. Review Animations supplied the strict review below. Animate Expo informed the standalone native blueprints only; no native code was touched.

The requested motion values take priority over generic skill defaults. No fourth visual direction, spring library, gestures, decorative loops or new route architecture was introduced.

| # | Location | Today (Pass 3C) | Purpose | Frequency | Suggested motion implemented |
| --- | --- | --- | --- | --- | --- |
| 1 | kineo-v1.1-canvas.html:972 | Duration selection rebuilds a whole screen | State indication | Occasional | Retained thumb: transform 220ms cubic-bezier(0.23,1,0.32,1); list 4px/.9→0/1 in 160ms; static reposition under reduction |
| 2 | kineo-tokens.css:602 | Native selection state appears instantly | Feedback | Tens/day | Persistent dot/check .5→1 + opacity, 180ms cubic-bezier(0.22,1.12,0.36,1); no spatial interpolation under reduction |
| 3 | kineo-v1.1-canvas.html:931 | Stage changes replace device chrome | Spatial consistency | Occasional | Retained shell; content 6px/.92→0/1 in 180ms quart; reduced opacity 150ms; no keyboard/tab/toolbar entrance |
| 4 | kineo-v1.1-canvas.html:990 | Timer is a fixed illustrative string | State indication | During a routine | Monotonic live countdown; normalized stroke progress, readable whole seconds, explicit completion; reduced arc steps once per second |
| 5 | kineo-tokens.css:624 | Only .96 button press feedback | Feedback | Tens/day | Pointer-down scale .97/.98/.985/.94 by target, 140ms quart; none under reduced motion or keyboard input |
| 6 | kineo-v1.1-canvas.html:912 | Rejected third area changes text only | Feedback | Occasional | Existing live text plus 2px/.5→0/1, 150ms quart; opacity-only reduced alternative |
| 7 | kineo-v1.1-canvas.html:931 | Question step counts have no continuity | State indication | Occasional | Retain fill, preserve current displayed width and interpolate inline-size 260ms quart; static reduced state |

Each candidate stays within the requested short UI budgets and supports a decision/state rather than decoration. The timer's elapsed duration is functional pacing, not a long entrance animation.

Rejected candidates:

- **Peer tab slides** — failed frequency and spatial-story gates. Today, History and You remain peers; no bounce or travel.
- **Toolbar/keyboard navigation choreography** — failed frequency gate. Screen/direction/appearance controls remain immediate; keyboard initiation suppresses transitions.
- **Botanical art breathing and animated history charts** — failed function gate. These distract from guidance and make records move for style.
- **Blur/elevation morphs on floating chrome** — failed performance/necessity gate. Existing materials remain static; only their established edge visibility changes.

Verdict: this interface needs small, purposeful feedback, not more spectacle. Retaining the duration control and phone shell is the highest-leverage continuity improvement. The accepted recipes are implemented here and translated into the native handoff; no separate motion-planning pass is needed.

## Exact change summary

### Shared CSS

Nine root motion tokens; guarded pointer press scales; persistent radio/checkbox pseudo-elements; selection-color/outline transitions; disabled-to-enabled continuation treatment; one sliding segment thumb with editorial/tactile/sculptural treatments; RTL direction; question progress track/fill; 44px timer review controls; explicit manual + system reduced-motion rules; keyboard transition suppression; forced-color thumb/selection treatment.

The old Pass 3B .96/150ms ease-out press rule and blanket .01ms reduced-motion rule were removed rather than left underneath conflicting replacements. No transition:all or will-change spray was added. Semantic palette, layout grid, shell dimensions and bespoke illustration geometry are retained.

### Canvas behavior

- Explicit onboarding, check-in/plan and routine/feedback flow membership; dedicated step groups for ten question stages.
- Focus-mode rendering patches the existing phone/content nodes. Status content changes only for an explicit device-chrome toggle; Lucide's icon conversion does not trigger status replacement. Top/bottom blur and homebar nodes stay in place.
- Reused question progress element carries its current presentation width into the next step. One layout measurement per transition establishes the start state after reattachment; no per-frame layout measurement.
- In-place duration updates retain both segment buttons/thumb and list container; only list items, metadata and selected attributes change. Plan level is untouched.
- Safety context follows the selected triggering answer. Upper-back Worse and Limited lead back to second-movement and ready respectively after a usual-pattern answer. Withheld copy names upper & mid back. Direct safety-check calls retain Neck / checkin-second fixture behavior, and a new clarification clears the old answer.
- go() rejects disconnected/stale controls, double-click dispatches and redundant same-route navigation without a timeout or animation lock. New valid intent can interrupt immediately.
- Live timing uses an injected monotonic clock and cancellation generations. Node fixture rendering schedules nothing. Mounted running stages support pause/resume and reviewer fast-forward, naturally complete at zero, announce completion once and enable Continue.
- No full render per timer tick. Only the SVG progress path/cursor update continuously. Text/ARIA readouts change at whole seconds or status changes; tick marks update only when their threshold changes.
- Leaving the stage stops pending callbacks. Pause/stop preserve the running-stage identity and time; completed/transition stages also resume to their own stage instead of restarting a timer. Visibility loss pauses; returning does not resume silently.
- Motion toggle is persisted in kineo.canvas.v11 and applied to root.dataset.motion. OS reduction still wins. Active WAAPI animations are cancelled on policy changes; keyboard input cancels/suppresses spatial choreography.
- Existing settings drafts, explicit continuation, area limits, reminders, alternative selection routes and production-only account boundaries remain prototype behavior.

## Motion review — before / after

| Before | After | Why |
| --- | --- | --- |
| Whole device replaced on each go() | Existing shell/status/blur/home nodes retained in focus mode | Stops hardware/material churn |
| Segment DOM replacement | CSS transition retargets the same pseudo-element | Rapid Quick/Standard reversal starts from current presentation |
| Inconsistent press vocabulary | One 140ms quart vocabulary with target-specific scales | Predictable pointer-down feedback |
| Dot/check appears only when checked | Pseudo-element remains mounted; scale/opacity interpolate | Both selecting and deselecting have a state path |
| No timer lifecycle | Injected-clock controller with generation cancellation | Pause/stop cannot leave a stale ticking callback |
| Per-frame string replacement risk | Cached SVG nodes; text updates at whole seconds | Avoid repeated parsing/layout and unnecessary text paint |
| Neck-only Area 2 clarification | Context + explicit resume destination | Safety copy and navigation reflect the actual answer |
| Blanket near-zero reduced-duration workaround | Explicit reduced states and static segment positioning | State remains visible without spatial motion |
| No duplicate navigation defense | Stale-source and repeat-target checks, no waiting | Avoid duplicate work without delaying a new action |
| Arbitrary future native spring translation | Version-pinned API checks and perceptual-duration explanation | No claim that CSS cubic curves are physical springs |

### Remaining findings by impact

**Performance — bounded exceptions, unprofiled:** requested selection background/color/outline transitions may repaint. The question fill animates inline-size on one absolute, childless, contained element. The SVG path stroke offset and cursor are paint work, not guaranteed composited animation. These are explicit task requirements, not hidden “GPU-only” claims. Blur intensity and shadows are not animated. Validate the combined SVG + progressive-blur cost on a real mid-range device.

**Interruptibility and timing:** CSS thumb/state transitions retarget; short WAAPI entrances read current presentation on interruption; a new stage does not wait for exit. The requested press-in/release timing is symmetric at 140ms rather than a new asymmetric token. That deliberate override of the generic skill preference needs touch review. Same-position repeated taps on touch hardware still require an actual browser test.

**Accessibility:** OS/manual reduction and keyboard suppression pass source/contract checks. Screen-reader focus order, timer announcement behavior, input focus rings under transforms and actual reduced-transparency rendering are not verified.

**Decision: Approve the source-level Pass 4 implementation; block production/visual motion sign-off until browser and release-device checks are complete.** This is not a 9.2/10 motion score or a claim that the experience “feels right” from Node tests.

## Verification results

Executed with the bundled Node runtime:

~~~
/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node outputs/verify-kineo-pass3a.cjs
/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node outputs/verify-kineo-pass3b.cjs
/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node outputs/verify-kineo-pass3c.cjs
/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node outputs/verify-kineo-pass4.cjs
~~~

| Verifier | Result | Evidence |
| --- | --- | --- |
| Pass 3A | PASS | 82 routes, three variants, appearances/persistence/chrome, 17 unique SVG primitives, declared core contrast pairs, embedded CSS match |
| Pass 3B | PASS | Native benchmark controls, explicit continuation, unchanged levels/duration metadata, routine footer isolation, history/data hierarchy; press expectation refined .96→.97 |
| Pass 3C | PASS | 15 radio groups, 297 route references, stateful areas/settings, all six static routine stages and 1,476 markup compositions |
| Pass 4 | PASS | Nine tokens, persistence/OS reduction/keyboard suppression, safety contexts and four return paths, monotonic timing/cleanup, DOM-contract updates, shell/progress identity, in-place segment mutation, production snapshot |

Pass 4 uses **explicit DOM-contract doubles**, not a general browser DOM implementation. These exercise the actual controller/mutation functions with modeled nodes and a fake frame clock. They do not validate CSS interpolation, layout, focus or accessibility-tree output. Existing Pass 3C output still lists motion choreography as outside that older script's remit; Pass 4 adds behavioral/source coverage, not visual coverage.

### Production unchanged

Read-only git status before and after:

~~~
 M apps/mobile/src/ui/theme/tokens.ts
?? docs/reviews/V1_1_DESIGN_CRITIQUE_AND_SPEC.md
~~~

Both are pre-existing changes. Neither was edited or reverted.

Additionally, all **338 tracked + non-ignored untracked files** were hashed at the start and compared after implementation. The ordered path/content manifest SHA-256 remained:

~~~
86315c4d862f6ecc61fa8866c410774c213114f5674af4142905399dc9de15c1
~~~

The Pass 4 verifier pins this snapshot and status as a pass-specific read-only-scope guard. It will intentionally fail after legitimate later production changes; review those changes before refreshing its expected snapshot. Ignored build/cache files are not part of that content manifest, and no command in this pass writes to the production repository.

## Still unverified / deferred

- Browser rendering at 402×874, especially added timer controls versus the fixed footer; smaller widths and 200% text.
- All six direction/theme combinations and System appearance under a real OS theme change.
- Visible stage/pill interpolation, RTL alignment, blur composition, tap feel and interruption at 60/120Hz.
- Keyboard/VoiceOver behavior, live announcements, focus clipping, forced colors and reduced transparency.
- Real performance recordings, low-end hardware, haptic timing and RN release-build correctness.
- Pass 5 82-screen stress testing / 164 PNG exports.
- Production domain engine, actual persistence, notifications, authentication and data operations. The canvas remains illustrative; timer completion is not movement completion or clinical evidence.

The previous browser-preview policy block was not bypassed using a new browser, server, Playwright or CDP path. No visual screenshots were fabricated. The HTML is ready for the next authorized browser review; the separate native document is ready for a later implementation pass, not already wired into the app.
