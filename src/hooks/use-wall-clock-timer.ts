import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A timer driven by wall-clock time rather than by counting ticks.
 *
 * Counting one second per setInterval callback is not timekeeping. Browsers
 * clamp timers in hidden tabs to once per second and, after a few minutes
 * hidden, to once per MINUTE; mobile browsers suspend them entirely. A
 * 25-minute Pomodoro left in a background tab therefore finished minutes
 * late, and even in the foreground the callback latency accumulated.
 *
 * Here the elapsed value is always derived from a stored timestamp, so the
 * tick rate only affects how smoothly the display updates, never accuracy.
 */
export interface WallClockTimer {
  /** Seconds elapsed (count up) or remaining (count down). */
  seconds: number;
  running: boolean;
  start: () => void;
  pause: () => void;
  reset: (toSeconds?: number) => void;
  toggle: () => void;
  /** True once a countdown has reached zero. */
  finished: boolean;
}

export function useWallClockTimer(
  initialSeconds: number,
  direction: "up" | "down",
  onFinish?: () => void,
): WallClockTimer {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  // Anchor: when the current run began, and the value it began from.
  const anchorRef = useRef<{ at: number; from: number } | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const read = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return null;
    const elapsed = (Date.now() - anchor.at) / 1000;
    return direction === "up"
      ? anchor.from + elapsed
      : Math.max(0, anchor.from - elapsed);
  }, [direction]);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      const value = read();
      if (value === null) return;

      if (direction === "down" && value <= 0) {
        setSeconds(0);
        setRunning(false);
        setFinished(true);
        anchorRef.current = null;
        onFinishRef.current?.();
        return;
      }
      setSeconds(value);
    };

    // 250ms keeps the display smooth; correctness does not depend on it.
    const id = setInterval(tick, 250);
    // Recompute immediately on return to the tab, so a throttled or
    // suspended interval cannot leave a stale reading on screen.
    const onVisible = () => !document.hidden && tick();
    document.addEventListener("visibilitychange", onVisible);
    tick();

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [running, direction, read]);

  const start = useCallback(() => {
    setSeconds((current) => {
      anchorRef.current = { at: Date.now(), from: current };
      return current;
    });
    setFinished(false);
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    // Capture the exact sub-second position, so repeated pause/resume does
    // not round away a fraction of a second each time.
    const value = read();
    if (value !== null) setSeconds(value);
    anchorRef.current = null;
    setRunning(false);
  }, [read]);

  const reset = useCallback(
    (toSeconds = initialSeconds) => {
      anchorRef.current = null;
      setRunning(false);
      setFinished(false);
      setSeconds(toSeconds);
    },
    [initialSeconds],
  );

  const toggle = useCallback(() => {
    if (running) pause();
    else start();
  }, [running, pause, start]);

  return { seconds, running, start, pause, reset, toggle, finished };
}

/** Format seconds as h:mm:ss, or mm:ss when under an hour. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  // Without the hour component a stopwatch past 60 minutes read "60:00",
  // ambiguous with a one-hour countdown.
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/**
 * Short completion chime via WebAudio.
 *
 * The tool had no sound, notification or title change at all, so a Pomodoro
 * finishing in a background tab signalled nothing — which defeats the point
 * of a technique built on not watching the clock. No asset needed, and
 * autoplay policy is satisfied because it always follows the user's click.
 */
export function playChime(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const now = ctx.currentTime;

    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const at = now + i * 0.18;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.4);
    });

    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    // Audio is a nicety; never let it break the timer.
  }
}
