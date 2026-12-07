import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApproachScene } from "@/components/game/scenes";
import { getScenario } from "@/lib/game/scenarios";

describe("Approach scene", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("advances automatically after exactly two seconds", () => {
    const onNext = vi.fn();
    render(<ApproachScene scenario={getScenario("sophie")} onNext={onNext} />);

    vi.advanceTimersByTime(1999);
    expect(onNext).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
