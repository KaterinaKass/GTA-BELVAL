import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountUp } from "@/components/game/ui";
import { scenarios } from "@/lib/game/scenarios";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Results count-up", () => {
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