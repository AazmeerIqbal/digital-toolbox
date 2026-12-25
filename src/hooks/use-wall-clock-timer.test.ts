import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { formatDuration, useWallClockTimer } from "./use-wall-clock-timer";

describe("formatDuration", () => {
  it("pads minutes and seconds", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(9)).toBe("00:09");
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(25 * 60)).toBe("25:00");
  });

  it("adds an hour component past 60 minutes", () => {
    // Previously read "60:00", ambiguous with a one-hour countdown.
    expect(formatDuration(3600)).toBe("1:00:00");
    expect(formatDuration(3661)).toBe("1:01:01");
    expect(formatDuration(86400)).toBe("24:00:00");
  });

  it("never renders a negative duration", () => {
    expect(formatDuration(-5)).toBe("00:00");
  });
});

describe("useWallClockTimer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("finishes on time when repeating timers are held back", () => {
    // Chrome runs intervals once a minute in a long-hidden tab.
    const real = globalThis.setInterval;
    const spy = vi
      .spyOn(globalThis, "setInterval")
      .mockImplementation(((fn: () => void) => real(fn, 60_000)) as typeof setInterval);
    const onFinish = vi.fn();
    const { result } = renderHook(() => useWallClockTimer(90, "down", onFinish));
    act(() => result.current.start());
    act(() => void vi.advanceTimersByTime(90_100));
    expect(onFinish).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(120_000));
    expect(onFinish).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("counts down from wall-clock time, not from tick count", () => {
    const { result } = renderHook(() => useWallClockTimer(60, "down"));
    act(() => result.current.start());

    // Simulate a throttled background tab: time passes but few ticks fire.
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    // A tick-counting timer would be wrong here; a wall-clock one is not.
    expect(result.current.seconds).toBeCloseTo(50, 0);
  });

  it("counts up for a stopwatch", () => {
    const { result } = renderHook(() => useWallClockTimer(0, "up"));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(result.current.seconds).toBeCloseTo(5, 0);
  });

  it("stops at zero and fires onFinish exactly once", () => {
    const onFinish = vi.fn();
    const { result } = renderHook(() => useWallClockTimer(2, "down", onFinish));
    act(() => result.current.start());

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.seconds).toBe(0);
    expect(result.current.running).toBe(false);
    expect(result.current.finished).toBe(true);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it("never goes negative", () => {
    const { result } = renderHook(() => useWallClockTimer(1, "down"));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.seconds).toBe(0);
  });

  it("preserves the remaining time across pause and resume", () => {
    const { result } = renderHook(() => useWallClockTimer(60, "down"));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    act(() => result.current.pause());

    const atPause = result.current.seconds;
    expect(atPause).toBeCloseTo(50, 0);

    // Time passing while paused must not advance the timer.
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current.seconds).toBe(atPause);

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(result.current.seconds).toBeCloseTo(45, 0);
  });

  it("does not lose a fraction of a second per pause cycle", () => {
    const { result } = renderHook(() => useWallClockTimer(0, "up"));
    // Ten pause/resume cycles of 1.5s each. Clearing the interval mid-second
    // and restarting a fresh 1000ms cycle used to discard the remainder.
    for (let i = 0; i < 10; i++) {
      act(() => result.current.start());
      act(() => {
        vi.advanceTimersByTime(1_500);
      });
      act(() => result.current.pause());
    }
    expect(result.current.seconds).toBeCloseTo(15, 1);
  });

  it("reset restores the initial value and stops", () => {
    const { result } = renderHook(() => useWallClockTimer(60, "down"));
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    act(() => result.current.reset());

    expect(result.current.seconds).toBe(60);
    expect(result.current.running).toBe(false);
    expect(result.current.finished).toBe(false);
  });

  it("reset can set a new duration", () => {
    const { result } = renderHook(() => useWallClockTimer(60, "down"));
    act(() => result.current.reset(300));
    expect(result.current.seconds).toBe(300);
  });

  it("clears its interval on unmount", () => {
    const clear = vi.spyOn(globalThis, "clearInterval");
    const { result, unmount } = renderHook(() => useWallClockTimer(60, "down"));
    act(() => result.current.start());
    unmount();
    expect(clear).toHaveBeenCalled();
  });
});
