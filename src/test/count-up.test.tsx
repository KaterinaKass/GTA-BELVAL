import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountUp } from "@/components/game/ui";
import { scenarios } from "@/lib/game/scenarios";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Results count-up", () => {
  it("grows at the same speed near the end as at the start", () => {
    vi.useFakeTimers();
    render(<CountUp from={0} to={1600} active />);
    const number = screen.getByLabelText("1,600");
    act(() => vi.advanceTimersByTime(400));
    expect(Number(number.textContent?.replaceAll(",", ""))).toBeCloseTo(400, -1);
    act(() => vi.advanceTimersByTime(800));
    expect(Number(number.textContent?.replaceAll(",", ""))).toBeCloseTo(1200, -1);
    act(() => vi.advanceTimersByTime(400));
    expect(number).toHaveTextContent("1,600");
  });
  it.each(scenarios)("$firstName: every green metric grows gradually and reaches its exact goal", (scenario) => {
    vi.useFakeTimers();
    for (const metric of scenario.results.metrics) {
      const { rerender, unmount } = render(<CountUp from={metric.before} to={metric.after} active={false} />);
      const number = screen.getByLabelText(metric.after.toLocaleString("en-US"));
      expect(number).toHaveTextContent(metric.before.toLocaleString("en-US"));
      rerender(<CountUp from={metric.before} to={metric.after} active />);
      act(() => vi.advanceTimersByTime(400));
      const intermediate = Number(number.textContent?.replaceAll(",", ""));
      expect(intermediate).toBeGreaterThan(metric.before);
      expect(intermediate).toBeLessThan(metric.after);
      act(() => vi.advanceTimersByTime(1250));
      expect(number).toHaveTextContent(metric.after.toLocaleString("en-US"));
      unmount();
    }
  });
});