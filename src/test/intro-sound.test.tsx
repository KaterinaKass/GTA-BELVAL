import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/components/game/Game";

vi.mock("@/lib/game/sound", () => ({
  playCue: vi.fn(),
  playCrewCue: vi.fn(),
  playResultsCue: vi.fn(),
  preloadPenSound: vi.fn(),
  setSoundEnabled: vi.fn(),
  setSoundScene: vi.fn(),
}));

let show: (() => void) | undefined;
beforeEach(() => {
  show = undefined;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        show = () => cb([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** A browser that allows sound only when `allowed` is true. */
function setup(allowed: boolean) {
  const state = { allowed };
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return this.muted || state.allowed
      ? Promise.resolve()
      : Promise.reject(new Error("NotAllowedError"));
  });
  const { container } = render(<Game />);
  return { state, video: container.querySelector("video")! };
}
const appear = () => act(async () => show?.());
const press = (key: string, target: Element = document.body) =>
  act(async () => {
    fireEvent.keyDown(target, { key });
  });

describe("Title sound", () => {
  it("starts when the title comes into view, not before", async () => {
    const { video } = setup(true);
    expect(video.muted).toBe(true);
    await appear();
    expect(video.muted).toBe(false);
    expect(screen.getByRole("button", { name: "Turn sound off" })).toBeTruthy();
  });
  it("stays muted if the browser refuses, then any key turns it on", async () => {
    const { state, video } = setup(false);
    await appear();
    expect(video.muted).toBe(true);
    expect(screen.getByRole("button", { name: "Turn sound on" })).toBeTruthy();
    state.allowed = true;
    await press("Shift");
    expect(video.muted).toBe(true);
    await press("a");
    expect(video.muted).toBe(false);
  });
  it("after the player mutes it, only a volume key brings it back", async () => {
    const { video } = setup(true);
    await appear();
    fireEvent.click(screen.getByRole("button", { name: "Turn sound off" }));
    await press("a");
    expect(video.muted).toBe(true);
    await press("AudioVolumeUp");
    expect(video.muted).toBe(false);
  });
});
