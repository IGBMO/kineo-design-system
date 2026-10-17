# Kineo v1.1 — Pass 3B handoff

Date: 2026-10-17. Scope: interactive HTML design canvas and its synchronized CSS, not production React Native or clinical content.

## Direction and spatial thesis

Operate mode. Preserve Pass 3A's three visual worlds, but give each task its own composition. The supplied palette and type choices take precedence over generic style warnings: tactile uses SF/system display and text, editorial uses its existing serif display stack, sculptural uses the existing bold sans. Base roles remain alabaster `#F7F6F1`, white `#FFFFFF`, soft sage `#EDF2EB`, eucalyptus `#1D463B`, forest `#0B130F`, and commitment lime `#C7F36A` in dark mode. Safety retains separate amber semantics.

The reading paths are welcome → truthful preview → action; question → answer → explicit continuation; plan reason → duration → sequence; routine identity → sample media → time state → controls; history summary → dated events; data management → separate permanent deletion. Text uses the shared leading rail. Tight related gaps are 8/12/16px, decision separation 24px, unrelated sections 32px. The 402px master retains 20px screen insets. At narrower review widths the frame shrinks and content wraps/scrolls rather than horizontally clipping. Footer actions occupy normal flex space, not the scrolling content layer.

Brief review: generic repeated headings, decorative answer arrows, and dashboard-like cards were rejected. The bespoke movement-path art remains the signature; the rest of the UI supports decisions. No new font, score, outcome claim, medical advice, or review credential was introduced. The historical critique's older tab names/hard dividers are superseded by the user's later Today / History / You and progressive-blur directives.

## Priority and grouping

Locations below are relative to this output directory.

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| HIGH | kineo-v1.1-canvas.html:584 | Answer controls navigate immediately and include decorative score icons | Native, named radio groups with an explicit Continue/Save action; selected state persists while reviewing | Keep controls distinct: selection is no longer confused with navigation |
| HIGH | kineo-v1.1-canvas.html:610 | Gentle's Standard button opens a Balanced plan | Length switches change only duration and step count within the current level | Product truth: duration must not select level |
| HIGH | kineo-v1.1-canvas.html:610 | Recommendation and rationale are dispersed | One focal recommendation contains level, title, reason and numeric metadata; duration follows; numbered sequence is open and collapsible; Begin is pinned | Order by importance |
| HIGH | kineo-v1.1-canvas.html:613 | Inconsistent secondary controls and a quiet safety link | Three-up Alternative / Skip / Pause; primary and semantic safety action in the reserved footer | Safety remains available independently of scroll position |
| HIGH | kineo-v1.1-canvas.html:646 | History competes with withheld guidance | Safety explanation and support guidance lead; History becomes quiet secondary text | Safety context outranks ordinary navigation |
| HIGH | kineo-v1.1-canvas.html:684 | Reset note detached; delete resembles ordinary management | Retention note is attached to Reset; labeled destructive section follows a 32px group gap and structural divider | Separate unrelated, irreversible actions |
| MEDIUM | kineo-tokens.css:363 | Selected row padding changes; icons consume label width | Stable 16px inset, 12px gap, 24px radio; 294px text measure at the 402px master (except meaningful area emblems) | Align shared edges and reserve width for decisions |
| MEDIUM | kineo-tokens.css:383 | Welcome hierarchy and artwork compete for vertical space | One 36px headline, full-width preview, grouped CTAs, no spacer | One opening story and one commitment |
| MEDIUM | kineo-v1.1-canvas.html:601 | Week/focus treatment differs between Today states | Quiet seven-day strip and unboxed focus row under the single hero on Today and Ready | Stable grouping without competitive score treatment |
| MEDIUM | kineo-v1.1-canvas.html:667 | Oversized weekly metric leads History | Compact consistency text followed immediately by dated sessions/check-ins; areas follow the timeline | The records users came for lead |

## Surface and interaction polish

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | kineo-tokens.css:462 | General 0.985 press scale and shared transitions | Primary/secondary buttons press to 0.96 over 150ms ease-out only with no reduced-motion preference; high-frequency rows/tabs remain static | Precise feedback without decorative motion |
| MEDIUM | kineo-tokens.css:363 | Answer state is largely color/border alone | Native checked state, filled radio dot, visible focus outline and a stable selected outline; hover cannot erase keyboard focus | Static and semantic state cues agree |
| MEDIUM | kineo-tokens.css:474 | Shadow-only boundaries disappear in forced colors | Explicit forced-color boundaries on controls and focal surfaces | Controls remain identifiable without elevation |

## Verification

Passed source/state checks:

- All 82 screen IDs and navigation targets, including radio continuation targets.
- Real canvas handler execution against a lightweight DOM test double: selection does not navigate, Continue follows the selected answer, duration switches preserve level, Begin carries the displayed level/step count into routine previews.
- Primary/safety footer extraction, exactly one safety escape on each benchmark routine screen, all three secondary controls, and the explicit timer-complete state.
- All three variants, appearance modes, device chrome toggles and variant persistence through the existing Pass 3A verifier.
- Embedded CSS is byte-identical to the standalone stylesheet after trimming its final newline.
- Core palette text/CTA/safety pairs meet the existing source contrast checks; this is not a rendered contrast audit.
- DOM order follows reading order; new layouts use logical properties and shrinkable text tracks. Reference answer measure is calculated, not browser-measured.

Not verified: rendered 402×874 fit, 375/320px views, 200% text/zoom, RTL/German stress tests, browser focus/motion behavior, VoiceOver output, full visual comparison across six theme/direction combinations. Browser preview was previously policy-blocked and was not retried through another surface. The Impeccable launcher was permission-denied; existing source and the Pass 1 critique were used directly. No PRODUCT.md or DESIGN.md was found in the inspected project tree.

Timers and history are illustrative design states, not a working clinical/routine engine. Use the canvas Screen selector or Next button to inspect timer-complete and other states. Account/data actions remain design-only. The 82-screen library includes screens outside the benchmark scope that were not restructured here.

Reproduce checks with the bundled Node runtime and `outputs/verify-kineo-pass3a.cjs`, then `outputs/verify-kineo-pass3b.cjs`.

**Block — production visual/accessibility sign-off.** Requested benchmark structures are implemented and source/state checks pass, but the unverified rendered and assistive-technology checks prevent declaring every Pass 1 High/Medium issue closed or assigning a ≥9.2 score.
