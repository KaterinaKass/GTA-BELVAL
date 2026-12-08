import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MissionGoogle } from "@/components/game/scenes";
import { scenarios } from "@/lib/game/scenarios";
vi.mock("@/lib/game/sound", () => ({ playCue: vi.fn() }));
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
it.each(scenarios)("$firstName search completes promptly, with Next locked until results", (scenario) => {
  render(<MissionGoogle scenario={scenario} onNext={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  act(() => vi.advanceTimersByTime(1800));
  expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  expect(screen.getByLabelText(scenario.search.query)).toHaveTextContent(scenario.search.query);
});