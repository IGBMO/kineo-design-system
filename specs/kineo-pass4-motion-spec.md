# Kineo v1.1 — Pass 4 motion specification

21 October 2026. Standalone design-canvas implementation plus **future integration blueprints**, not an RN patch or a device-tested release.

## Scope and motion contract

Canvas: /Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-v1.1-canvas.html  
Styles: /Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-tokens.css  
Production repository: /Users/chiemerieonyeanusi/Documents/Codex/Kineo-working/kineo — read only.

No new animation dependency was added to the HTML. CSS handles press/selection/thumb feedback; cancellable WAAPI handles short content entrances; a monotonic, injected-clock controller drives live pacing. No artificial navigation delay. No animation completion callback decides eligibility, saves data, advances a movement, or changes a level.

The supplied “spring” cubic-bezier has modest overshoot; it is **not a physical spring and is not critically damped**. Native blueprints use real Reanimated springs. They are a perceptual translation, not a numerical claim of matching CSS trajectories.

## Before / after specification

| Component / Interaction | Before (Pass 3C) | After (Pass 4) | Why |
| --- | --- | --- | --- |
| Responsive curve | Built-in ease-out on buttons | --kineo-ease-out-quart: cubic-bezier(0.23, 1, 0.32, 1) | Immediate response, measured settle |
| Selection curve | Instant dot/check | --kineo-ease-spring: cubic-bezier(0.22, 1.12, 0.36, 1) | Small, contained selection feedback |
| Standard curve | Ad hoc edge-opacity ease | --kineo-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1) | Consistent non-spatial feedback |
| Press duration | 150ms, primary scale .96 | --kineo-dur-press: 140ms; .97 button/segment, .98 choice, .985 row, .94 icon | Acknowledgement on pointer-down |
| Selection duration | Instant selection | --kineo-dur-select: 180ms; persistent pseudo-elements .5→1, opacity 0→1 | State change stays visible; check rotation retained |
| Duration thumb | Re-render and background swap | --kineo-dur-pill: 220ms; retained ::before, 0→100% (RTL −100%) | Same control moves rather than disappearing |
| Stage duration | Whole frame replaced | --kineo-dur-stage: 180ms; content 6px/.92→0/1 | Preserve context inside a stable device shell |
| Progress duration | Static step label | --kineo-dur-progress: 260ms; retained question progress fill | Continue from displayed progress, not zero |
| Reduced duration | Blanket near-zero transition duration | --kineo-dur-reduced: 150ms; opacity/color only where useful | Preserve comprehension without spatial travel |
| Enable continuation | Immediate disabled-state swap | Background/color + disabled .985→1 | Explain the newly available commitment |
| Third-area rejection | Live status text only | Existing live status + 2px/.5→0/1, 150ms quart | Confirm why a third checkbox did not stick |
| Movement sequence | Entire plan rebuilt | Retained list; 4px/.9→0/1 over 160ms quart | Update length without implying level changed |
| Safety clarification | Neck fixture on both areas | Trigger carries area + correct resume destination | Upper-back answers cannot loop into the wrong question |
| Live pacing | Fixed SVG/time fixtures | Clock-driven normalized SVG path, 1-second readout, explicit completion | Review timing; never infer movement completion |
| Pause / stop / hidden page | Fixture navigation | Cancel scheduled frame; preserve paused preview position; visibility return stays paused | No hidden progress or accidental background continuation |
| Completion | Separate static screen only | 00:00, completion caption and live announcement; unlock Continue | Timer expiry invites a choice, never auto-advances |
| Rapid navigation | Repeated go() rendered again | Same-target idempotence; reject stale/disconnected/double-click controls | Fresh intent remains immediately interruptible |
| Peer tabs / toolbar / keyboard | Instant | Still instant; no entrance/bounce for toolbar and peer tabs, keyboard transition suppression | High-frequency navigation should not cost time |
| Device shell and blur | Recreated on navigation | Retain phone/status/home/blur nodes in focus mode; static blur intensities | Material stability without costly filter animation |

## HTML behavioral invariants

- Static phone() frames preserve the six review samples (00:42, 00:00, Ready, 01:37, Done, 01:00). Live timing starts only on a mounted, single-screen browser view. Boards stay deterministic.
- Quick/Standard updates the existing thumb and buttons in place. Gentle stays Gentle; Balanced stays Balanced. The selected duration still supplies five/seven sample steps when beginning.
- Live player → Continue → transition; upper-back timer → Continue → last-step; alternative timer → Continue → transition. These are illustrative canvas routes, not the production sequence engine.
- Pause preserves the current running-stage ID and remaining seconds. A safety detour goes back to the paused view, not straight to motion. Stop, skip, navigation and pagehide cancel pending frames; stale callbacks carry an invalid generation.
- Hidden-page timing pauses and requires an explicit Resume timer. Timer expiration never means an exercise was completed.
- Direct safety-check navigation resets to the established Neck / checkin-second fixture. Triggered upper-back Worse returns to second-movement after usual-pattern confirmation; upper-back Limited returns to ready. Triggered upper-back withholding uses upper-back copy.
- Answer/preference drafts and all 82 routes remain available. This pass does not implement an authoritative clinical safety gate or persistent domain engine.
- Motion preference persists with the existing canvas state. Effective reduction is the union of the toolbar preference and OS preference. Switching either cancels active WAAPI motion. Keyboard actions suppress transitions. Reduced segmented controls reposition statically using logical inset; the selected option does not disappear.
- Progress uses an absolutely positioned, childless fill with contained layout/paint. The requested inline-size transition is a deliberate non-compositor exception. SVG stroke/cursor updates and selection color/outline can also paint. They are **not** claimed to be GPU-only.
- No animated shadows/blur, inherited per-frame CSS variables, global will-change, perpetual decorative motion, or animation wait-locks.

## Native integration prerequisites — verified sources, no installs performed

The read-only mobile package manifest declares Expo ~57.0.25, RN 0.86.3, Reanimated **4.5.1**, Worklets **0.10.1**, and Expo Router ~57.0.21. It does not declare expo-haptics, react-native-svg or react-native-gesture-handler directly.

The exact 4.5.1 compatibility manifest lists RN 0.83–0.86 and Worklets 0.10.x under Fabric. This matches the declared versions, but does not prove a successful native build. Confirm New Architecture, native lockfiles and installed dependency resolution during implementation. [Pinned 4.5.1 compatibility](https://raw.githubusercontent.com/software-mansion/react-native-reanimated/4.5.1/packages/react-native-reanimated/compatibility.json)

Expo SDK 57 configures the animation Babel plugin through babel-preset-expo; use Expo-compatible dependency resolution for any missing packages during the later authorized integration. No install, prebuild or native compilation was run now. [Expo SDK 57 Reanimated setup](https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/)

Reanimated 4.5.1 duration-based springs use a perceptual duration; their full duration is 1.5× that value. The native values below convert the requested 140/180/220ms finish budgets to perceptual durations. Damping 1 is critically damped; .92 selection damping is deliberately slightly underdamped. [Pinned spring config](https://raw.githubusercontent.com/software-mansion/react-native-reanimated/4.5.1/packages/react-native-reanimated/src/animation/spring/springConfigs.ts)

Shared-value get/set calls belong in effects, handlers and worklets, not render. [Shared values](https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue/) The synchronous useReducedMotion hook reflects startup state; subscribe to AccessibilityInfo changes for a live preference. [Reduced motion](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/)

Use scheduleOnRN for occasional UI-runtime callbacks; never queue React work every frame. [Worklets scheduling](https://docs.swmansion.com/react-native-worklets/docs/threading/scheduleOnRN/) Haptics are optional, can be unavailable or suppressed, and must never be the sole feedback. [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)

### Blueprint 1 — tokens and live accessibility policy

These TSX blocks form a proposed component module. They require integration/typechecking in the actual project, which is intentionally deferred. Pass semantic colors from Kineo's selected light/dark direction; do not hardcode a second palette. Run dependency checks before adopting the module.

~~~tsx
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo, AppState, I18nManager, Pressable, Text, View,
  type PressableProps, type StyleProp, type ViewStyle
} from 'react-native';
import Animated, {
  cancelAnimation, Easing, ReduceMotion, useAnimatedProps,
  useAnimatedReaction, useAnimatedStyle, useFrameCallback,
  useReducedMotion, useSharedValue, withSpring, withTiming
} from 'react-native-reanimated';
import {scheduleOnRN, scheduleOnUI} from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import Svg, {Path} from 'react-native-svg';

const quart = Easing.bezier(0.23, 1, 0.32, 1);
const standard = Easing.bezier(0.2, 0.8, 0.2, 1);
export const v11Motion = {
  // duration is perceptual in Reanimated 4.5.1, not CSS wall-clock time.
  pressSpring: {duration: 140 / 1.5, dampingRatio: 1,
    overshootClamping: true, reduceMotion: ReduceMotion.System},
  selectionSpring: {duration: 180 / 1.5, dampingRatio: .92,
    reduceMotion: ReduceMotion.System},
  pillSpring: {duration: 220 / 1.5, dampingRatio: 1,
    overshootClamping: true, reduceMotion: ReduceMotion.System},
  stageEnter: {duration: 180, easing: quart},
  sequenceEnter: {duration: 160, easing: quart},
  progressTiming: {duration: 260, easing: quart},
  reducedMotionFade: {duration: 150, easing: standard,
    reduceMotion: ReduceMotion.Never},
} as const;

// Never allows an app-level Standard setting to override OS reduction.
export function useKineoReducedMotion(manualReduced = false) {
  const startup = useReducedMotion();
  const [systemReduced, setSystemReduced] = useState(startup);
  useEffect(() => {
    let active = true, changed = false;
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged', value => {
        changed = true;
        if (active) setSystemReduced(value);
      });
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active && !changed) setSystemReduced(value);
    }).catch(() => {});
    return () => {active = false; subscription.remove();};
  }, []);
  return manualReduced || systemReduced;
}

function selectionHaptic() {
  // Fire once at the causal user commitment, never on a timer tick.
  void Haptics.selectionAsync().catch(() => {});
}
type Palette = {ink: string; muted: string; action: string;
  surface: string; soft: string; line: string};
~~~

### Blueprint 2 — AnimatedPressable

Press-in acknowledges; onPress commits only after native Pressable's release/cancellation rules. Animation runs on the UI runtime. Native Pressable dispatch itself still depends on the RN event runtime; do not claim the entire recognition path is JS-independent. If profiling later proves recognition latency under load, use a UI-thread Gesture Handler tap recognizer with scroll-cancellation, accessibility activation and one commit path—not simultaneous competing press recognizers.

~~~tsx
const NativeAnimatedPressable = Animated.createAnimatedComponent(Pressable);
type TactileProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  reduced: boolean;
  pressScale?: number;
};
export function AnimatedPressable({
  reduced, pressScale = .97, disabled, style,
  onPressIn, onPressOut, ...rest
}: TactileProps) {
  const scale = useSharedValue(1);
  const setPressed = useCallback((pressed: boolean) => {
    scheduleOnUI(() => {
      'worklet';
      scale.set(reduced || disabled ? 1 :
        withSpring(pressed ? pressScale : 1, v11Motion.pressSpring));
    });
  }, [reduced, disabled, pressScale, scale]);
  useEffect(() => {
    if (reduced || disabled) {
      scheduleOnUI(() => {
        'worklet'; cancelAnimation(scale); scale.set(1);
      });
    }
  }, [reduced, disabled, scale]);
  const animated = useAnimatedStyle(() => ({
    transform: [{scale: reduced ? 1 : scale.get()}]
  }));
  return <NativeAnimatedPressable {...rest}
    disabled={disabled} accessibilityState={{...rest.accessibilityState, disabled}}
    hitSlop={4} pressRetentionOffset={8}
    onPressIn={event => {setPressed(true); onPressIn?.(event);}}
    onPressOut={event => {setPressed(false); onPressOut?.(event);}}
    style={[{minHeight: 48, justifyContent: 'center'}, style, animated]}
  />;
}
~~~

Use .98 for answer rows, .985 for navigation rows, .94 for icon controls, and .97 for commitments. Do not wrap peer tabs or toolbar controls with spatial feedback. Preserve visible focus and native accessibility roles; layout reserves at least 48dp targets, with primary actions at least 52pt. Disabled controls cannot commit.

### Blueprint 3 — selection mark and sliding duration control

Keep native accessibility roles/checked state on the entire selectable row. The mark is decorative. Selection changes draft state; Continue/Save commits. Use the existing state machine rather than navigating from radio onPress.

~~~tsx
export function SelectionMark({checked, checkbox = false, reduced, color}: {
  checked: boolean; checkbox?: boolean; reduced: boolean; color: string
}) {
  const scale = useSharedValue(checked ? 1 : .5);
  const alpha = useSharedValue(checked ? 1 : 0);
  useEffect(() => {
    scheduleOnUI(() => {
      'worklet';
      scale.set(reduced ? (checked ? 1 : .5) :
        withSpring(checked ? 1 : .5, v11Motion.selectionSpring));
      alpha.set(withTiming(checked ? 1 : 0,
        reduced ? v11Motion.reducedMotionFade : v11Motion.stageEnter));
    });
  }, [checked, reduced, scale, alpha]);
  const style = useAnimatedStyle(() => ({
    opacity: alpha.get(),
    transform: [{scale: reduced ? 1 : scale.get()},
      {rotate: checkbox ? '-45deg' : '0deg'}]
  }));
  return <Animated.View accessible={false}
    style={[checkbox ? {
      width: 12, height: 7, borderLeftWidth: 2, borderBottomWidth: 2,
      borderColor: color
    } : {width: 10, height: 10, borderRadius: 5, backgroundColor: color}, style]}
  />;
}

export function SegmentedControl({index, onChange, reduced, palette,
  direction = 'tactile'}: {
  index: 0 | 1; onChange: (index: 0 | 1) => void;
  reduced: boolean; palette: Palette;
  direction?: 'tactile' | 'editorial' | 'sculptural'
}) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const measured = useRef(false);
  const cell = Math.max(0, (width - 8) / 2);
  const rtl = I18nManager.isRTL;
  useEffect(() => {
    const target = cell * (rtl ? 1 - index : index);
    const immediate = reduced || !measured.current;
    measured.current = width > 0;
    scheduleOnUI(() => {
      'worklet';
      x.set(immediate ? target : withSpring(target, v11Motion.pillSpring));
    });
  }, [cell, index, reduced, rtl, width, x]);
  const pill = useAnimatedStyle(() => ({
    transform: [{translateX: x.get()}]
  }));
  return <View onLayout={e => setWidth(e.nativeEvent.layout.width)}
    style={{padding: 4, backgroundColor: palette.soft,
      borderRadius: direction === 'editorial' ? 8 : 999,
      flexDirection: rtl ? 'row-reverse' : 'row'}}>
    <Animated.View pointerEvents="none" accessible={false}
      style={[{position: 'absolute', left: 4, top: 4, bottom: 4,
        width: cell, borderRadius: direction === 'editorial' ? 4 : 999,
        backgroundColor: palette.surface,
        borderTopWidth: direction === 'tactile' ? 1 : 0,
        borderTopColor: palette.line}, pill]} />
    {(['Quick · 5 min', 'Standard · 10 min'] as const).map((label, i) =>
      <AnimatedPressable key={label} reduced={reduced}
        accessibilityRole="radio" accessibilityState={{checked: index === i}}
        accessibilityLabel={label} style={{flex: 1, minHeight: 52, padding: 8}}
        onPress={() => {
          if (i === index) return;
          selectionHaptic();
          onChange(i as 0 | 1); // Duration only. Never change the level here.
        }}>
        <Text style={{textAlign: 'center', color: palette.ink,
          fontVariant: ['tabular-nums']}}>{label}</Text>
      </AnimatedPressable>)}
  </View>;
}
~~~

Apply the existing direction's static shadow recipe to the thumb. Do not animate boxShadow/elevation. Dark tactile thumb gets a static specular top line; editorial is flat and 4pt-radius; sculptural remains a borderless pill. RTL positions above use physical left with explicit index mapping; do not also mirror the transform a second time.

### Blueprint 4 — wizard content and progress

True routes use Expo Router/native-stack transitions. Today/History/You peers use no slide. This component is only for changing question stages inside a persistent wizard screen; status bar, safe areas and navigation/action chrome sit outside it. No wait-for-exit mode. Set keyboardInitiated for hardware-keyboard advancement. Keep screen-reader focus management in the domain/UI adapter.

~~~tsx
export function WizardStage({stageKey, reduced, keyboardInitiated = false,
  children}: React.PropsWithChildren<{
  stageKey: string; reduced: boolean; keyboardInitiated?: boolean;
}>) {
  const enter = useSharedValue(1);
  const previous = useRef(stageKey);
  useEffect(() => {
    const changed = previous.current !== stageKey;
    previous.current = stageKey;
    scheduleOnUI(() => {
      'worklet';
      if (keyboardInitiated || !changed) {
        cancelAnimation(enter); enter.set(1); return;
      }
      // Don't jump back to zero if another stage arrives during this entrance.
      if (enter.get() >= 1) enter.set(0);
      enter.set(withTiming(1,
        reduced ? v11Motion.reducedMotionFade : v11Motion.stageEnter));
    });
  }, [stageKey, reduced, keyboardInitiated, enter]);
  const style = useAnimatedStyle(() => ({
    opacity: .92 + .08 * enter.get(),
    transform: [{translateY: reduced ? 0 : 6 * (1 - enter.get())}]
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function QuestionProgress({step, total, reduced, palette}: {
  step: number; total: number; reduced: boolean; palette: Palette;
}) {
  const ratio = useSharedValue(step / total);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    scheduleOnUI(() => {
      'worklet';
      ratio.set(reduced ? step / total :
        withTiming(step / total, v11Motion.progressTiming));
    });
  }, [step, total, reduced, ratio]);
  const fill = useAnimatedStyle(() => ({width: width * ratio.get()}));
  return <View accessibilityRole="progressbar"
    accessibilityLabel="Question progress"
    accessibilityValue={{min: 0, max: total, now: step}}
    onLayout={e => setWidth(e.nativeEvent.layout.width)}
    style={{height: 4, backgroundColor: palette.soft, borderRadius: 999,
      overflow: 'hidden'}}>
    <Animated.View style={[{position: 'absolute', start: 0, top: 0, bottom: 0,
      borderRadius: 999, backgroundColor: palette.ink}, fill]} />
  </View>;
}
~~~

Progress is the narrowly scoped absolute-child width exception; no siblings are measured per animation frame. Keep this component mounted across same-area questions. Reset its key when moving to a different area flow. Sequence changes use the same entrance mechanism with 4pt/.9 and 160ms; do not animate a health/history chart just to show loading.

### Blueprint 5 — UI-runtime pacing controller and AnimatedPath

Mount one controller per routine session step, keyed by the actual step identity. The authoritative domain state owns completion/skip/alternative actions. This pacing controller reports only elapsed timing and explicitly paused state.

The example path is the same 270-degree radius-58 instrument translated to a 160×160 viewBox; its dash length is actual geometry, not a browser-only pathLength assumption. Reuse the bespoke static guides around it. Text changes at most once a second or on a state change, not each frame.

~~~tsx
const AnimatedPath = Animated.createAnimatedComponent(Path);
const ARC = 58 * Math.PI * 1.5;
const ARC_D = 'M38.988 121.012 A58 58 0 1 1 121.012 121.012';

export function PacingTimer({totalSeconds, initialRemaining, reduced, palette,
  onTimingComplete, onContinue, onStop, reviewControls = false}: {
  totalSeconds: number; initialRemaining: number; reduced: boolean;
  palette: Palette; onTimingComplete: () => void;
  onContinue: () => void; onStop: () => void; reviewControls?: boolean;
}) {
  const remaining = useSharedValue(initialRemaining * 1000);
  const running = useSharedValue(AppState.currentState === 'active');
  const previousTime = useSharedValue<number | null>(null);
  const [display, setDisplay] = useState({
    seconds: Math.ceil(initialRemaining),
    paused: AppState.currentState !== 'active'
  });
  const reported = useRef(false);
  const mounted = useRef(true);
  const publish = useCallback((seconds: number, paused: boolean) => {
    if (!mounted.current) return;
    setDisplay({seconds, paused});
    if (seconds === 0 && !reported.current) {
      reported.current = true;
      AccessibilityInfo.announceForAccessibility(
        'Timer complete. Continue when you choose.');
      onTimingComplete(); // Timing state only. Do not advance a route here.
    }
  }, [onTimingComplete]);

  const frames = useFrameCallback(frame => {
    'worklet';
    if (!running.get() || remaining.get() <= 0) {
      previousTime.set(null); return;
    }
    const previous = previousTime.get();
    previousTime.set(frame.timestamp);
    if (previous === null) return;
    const next = Math.max(0, remaining.get() - (frame.timestamp - previous));
    remaining.set(next);
    if (next === 0) {running.set(false); previousTime.set(null);}
  }, false);

  useAnimatedReaction(
    () => ({seconds: Math.ceil(remaining.get() / 1000),
      paused: !running.get()}),
    (current, prior) => {
      if (!prior || current.seconds !== prior.seconds ||
          current.paused !== prior.paused) {
        scheduleOnRN(publish, current.seconds, current.paused);
      }
    }, [publish]
  );

  useEffect(() => {
    mounted.current = true;
    frames.setActive(true);
    const listener = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        scheduleOnUI(() => {
          'worklet'; running.set(false); previousTime.set(null);
        });
      }
      // Do not automatically resume on foreground.
    });
    return () => {
      mounted.current = false;
      listener.remove(); frames.setActive(false);
      scheduleOnUI(() => {
        'worklet'; running.set(false); previousTime.set(null);
      });
    };
  }, [frames, previousTime, running]);

  // No frame callbacks while paused/completed, including hidden-state pauses.
  useEffect(() => {
    frames.setActive(!display.paused && display.seconds > 0);
  }, [frames, display.paused, display.seconds]);

  const props = useAnimatedProps(() => {
    const ms = reduced
      ? Math.ceil(remaining.get() / 1000) * 1000 : remaining.get();
    const progress = Math.max(0, Math.min(1, 1 - ms / (totalSeconds * 1000)));
    return {strokeDashoffset: ARC * (1 - progress)};
  });
  const pauseOrResume = () => scheduleOnUI(() => {
    'worklet';
    if (remaining.get() <= 0) return;
    previousTime.set(null); running.set(!running.get());
  });
  const finishPreview = () => scheduleOnUI(() => {
    'worklet'; remaining.set(0); running.set(false); previousTime.set(null);
  });
  const stop = () => {
    frames.setActive(false);
    scheduleOnUI(() => {
      'worklet'; running.set(false); previousTime.set(null);
      scheduleOnRN(onStop); // Domain stop route opens after the clock is frozen.
    });
  };
  const time = String(Math.floor(display.seconds / 60)).padStart(2, '0') +
    ':' + String(display.seconds % 60).padStart(2, '0');
  return <View>
    <Svg width="100%" height={164} viewBox="0 0 160 160" accessible={false}>
      <Path d={ARC_D} fill="none" stroke={palette.soft}
        strokeWidth={5} strokeLinecap="round" />
      <AnimatedPath d={ARC_D} fill="none" stroke={palette.action}
        strokeWidth={4} strokeLinecap="round"
        strokeDasharray={[ARC, ARC]} animatedProps={props} />
    </Svg>
    <Text accessibilityRole="timer" accessibilityLiveRegion="none"
      style={{textAlign: 'center', color: palette.ink,
        fontSize: 34, fontVariant: ['tabular-nums']}}>{time}</Text>
    <Text style={{textAlign: 'center', color: palette.muted}}>
      {display.seconds === 0 ? 'Complete — ready for next step'
        : display.paused ? 'Paused · resume when ready' : 'Time remaining'}
    </Text>
    <AnimatedPressable reduced={reduced}
      disabled={display.seconds === 0} onPress={pauseOrResume}>
      <Text>{display.paused ? 'Resume timer' : 'Pause timer'}</Text>
    </AnimatedPressable>
    {reviewControls && <AnimatedPressable reduced={reduced}
      disabled={display.seconds === 0} onPress={finishPreview}>
      <Text>Complete timer · preview only</Text>
    </AnimatedPressable>}
    <AnimatedPressable reduced={reduced}
      disabled={display.seconds > 0} onPress={onContinue}>
      <Text>{display.seconds > 0 ? 'Continue when timer ends' : 'Continue'}</Text>
    </AnimatedPressable>
    <AnimatedPressable reduced={reduced} onPress={stop}>
      <Text>Something feels wrong</Text>
    </AnimatedPressable>
  </View>;
}
~~~

Integration responsibilities:

1. Put the Continue and safety buttons in the existing persistent footer, not inside scrolling media. The blueprint includes them together to show the state wiring; the real component should expose timer state/actions to the parent footer.
2. Before Pause/Skip/Alternative/Stop navigation, freeze the UI clock and copy remaining time/current step to the session store through one scheduleOnRN call. On explicit resume, restore that snapshot. Do not reset initialRemaining on each React render.
3. Remove reviewer fast-forward controls from production. Do not use a timer or animation callback as proof of movement completion.
4. Memoize onTimingComplete/onContinue/onStop. Reject stale step/session IDs and duplicate domain commits. Navigation must not wait for a spring.
5. Haptics: selectionAsync once for an actual changed selection/segment; optional notificationAsync(Success) only after a real saved operation—not timer expiration. From UI worklets schedule the RN-scope haptic helper once; catch unavailable hardware gracefully. Scheduling is asynchronous, so actual haptic/visual alignment must be tested, not claimed frame-perfect.
6. Account for AppState, route blur, unmount, safety interruption and fast refresh. Cancel callbacks when the session is invalidated. Preserve OS appearance and accessibility settings independently.
7. Native runtime values, SVG prop support, RTL mirroring, focus and haptics must be typechecked and tested in an authorized release build. No production integration was performed in Pass 4.

## Acceptance and remaining tests

Source/VM tests cover navigation, normalized control state, static fixtures, timer-clock transitions, mounted DOM-contract updates, CSS parity, context-aware safety return paths and production file hashes.

Browser/device acceptance remains outstanding: 402×874 overflow and footer visibility with timer controls, native radio keyboard behavior, actual retained-DOM transition interpolation, rapid reversals, same-position repeated taps, OS/manual reduced-motion changes mid-flight, RTL pill endpoints, all six appearance/direction combinations, screen-reader focus/live announcements and reduced-transparency blur behavior. Profile SVG paint and layered chrome on a mid-range phone at 60/120Hz. No performance claim follows from passing Node tests.

No Pass 5 full-screen export, native build, clinical review, server persistence or score ≥9.2 claim is included.
