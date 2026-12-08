import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContractScene, CrewScene, MissionCity, MissionWebsite, TalkScene } from "@/components/game/scenes";
import { getScenario } from "@/lib/game/scenarios";
import { playCue } from "@/lib/game/sound";

vi.mock("@/lib/game/sound", () => ({
  playCue: vi.fn(), playCrewCue: () => () => {}, playResultsCue: () => () => {}, preloadPenSound: () => Promise.resolve(),
}));
beforeEach(() => vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

describe("Selection sounds by block type", () => {
  const scenario = getScenario("sophie");
  it("all need checkboxes share their own sound", () => {
    render(<TalkScene scenario={scenario} onNext={vi.fn()} />);
    for (const problem of scenario.problems) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(problem.short.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }));
    }
    expect(vi.mocked(playCue).mock.calls).toEqual(scenario.problems.map(() => ["need"]));
  });
  it.each([MissionWebsite, MissionCity])("all approval blocks use the task sound", (Screen) => {
    render(<Screen scenario={scenario} onNext={vi.fn()} />);
    const buttons = screen.getAllByRole("button", { pressed: false });
    buttons.forEach((button) => fireEvent.click(button));
    expect(vi.mocked(playCue).mock.calls).toEqual(buttons.map(() => ["task"]));
  });
  it("crew cards use the crew sound, with original hair audio following mute", () => {
    const { rerender } = render(<CrewScene scenario={scenario} onNext={vi.fn()} soundOn />);
    fireEvent.click(screen.getByRole("button", { name: /Ekaterina/ }));
    expect(playCue).toHaveBeenCalledWith("crew");
    const video = document.querySelector("video")!;
    expect(video.muted).toBe(false);
    rerender(<CrewScene scenario={scenario} onNext={vi.fn()} soundOn={false} />);
    expect(video.muted).toBe(true);
  });
  it("automatic signing uses the pen recording, not a musical chime", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ clearRect: vi.fn(), fillText: vi.fn() } as unknown as CanvasRenderingContext2D);
    render(<ContractScene scenario={scenario} onNext={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Sign as Sophie Weber" }));
    expect(playCue).toHaveBeenCalledExactlyOnceWith("sign");
    vi.restoreAllMocks();
  });
  it("hand signing plays the pen cue on contact, before moving", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ beginPath: vi.fn(), moveTo: vi.fn() } as unknown as CanvasRenderingContext2D);
    render(<ContractScene scenario={scenario} onNext={vi.fn()} />);
    const canvas = screen.getByLabelText("Signature field");
    Object.defineProperty(canvas, "setPointerCapture", { value: vi.fn() });
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 20, clientY: 30 });
    expect(playCue).toHaveBeenCalledExactlyOnceWith("pen");
    vi.restoreAllMocks();
  });
});