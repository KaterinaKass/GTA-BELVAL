import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CrewScene, MissionResults } from "@/components/game/scenes";
import { crew, getScenario, scenarios } from "@/lib/game/scenarios";
import { playCrewCue, playResultsCue } from "@/lib/game/sound";

vi.mock("@/lib/game/sound", () => ({ playCue: vi.fn(), playCrewCue: vi.fn(), playResultsCue: vi.fn() }));

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

describe("Crew selection sounds", () => {
  for (const member of crew) {
    it(`${member.name}: sound once per tick, stops on untick and exit`, () => {
      const stop = vi.fn();
      vi.mocked(playCrewCue).mockReturnValue(stop);
      const { unmount } = render(<CrewScene scenario={getScenario("sophie")} onNext={vi.fn()} />);
      const button = screen.getByRole("button", { name: new RegExp(member.name) });
      fireEvent.click(button);
      expect(playCrewCue).toHaveBeenCalledExactlyOnceWith(member.id);
      fireEvent.click(button);
      expect(playCrewCue).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
      fireEvent.click(button);
      expect(playCrewCue).toHaveBeenCalledTimes(2);
      unmount();
      expect(stop).toHaveBeenCalledTimes(2);
    });
  }
});

describe("Results sounds", () => {
  it.each(scenarios)("$firstName: plays only when green numbers start", (scenario) => {
    const stop = vi.fn();
    vi.mocked(playResultsCue).mockReturnValue(stop);
    const { unmount } = render(<MissionResults scenario={scenario} onNext={vi.fn()} />);
    expect(playResultsCue).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Six months later$/ }));
    expect(playResultsCue).toHaveBeenCalledTimes(1);
    unmount();
    expect(stop).toHaveBeenCalledTimes(1);
  });
});