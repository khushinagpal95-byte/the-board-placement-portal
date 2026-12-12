import { renderHook, act } from "@testing-library/react";
import useDebounce from "../../hooks/useDebounce.js";

/* Fake timers let the test "fast-forward" time instead of really waiting 400 ms. */
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("useDebounce", () => {
  test("returns the first value immediately", () => {
    const { result } = renderHook(() => useDebounce("a", 400));
    expect(result.current).toBe("a");
  });

  test("updates only after the delay has passed", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), { initialProps: { value: "a" } });
    rerender({ value: "ab" });
    expect(result.current).toBe("a");

    act(() => { jest.advanceTimersByTime(399); });
    expect(result.current).toBe("a");

    act(() => { jest.advanceTimersByTime(1); });
    expect(result.current).toBe("ab");
  });

  test("typing again restarts the timer, so only the last value is used", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), { initialProps: { value: "a" } });
    rerender({ value: "ab" });
    act(() => { jest.advanceTimersByTime(300); });
    rerender({ value: "abc" });
    act(() => { jest.advanceTimersByTime(300); });
    expect(result.current).toBe("a");          // 600 ms passed, but the timer was restarted
    act(() => { jest.advanceTimersByTime(100); });
    expect(result.current).toBe("abc");
  });
});
