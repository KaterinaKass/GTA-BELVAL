import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TitleScene } from "@/components/game/scenes";

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Title drone intro", () => {
  it("uploaded soundtrack obeys the global sound setting, including replay", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const { container, rerender } = render(<TitleScene onStart={vi.fn()} soundOn={false} />);
    const video = container.querySelector("video")!;
    expect(video.muted).toBe(true);
    rerender(<TitleScene onStart={vi.fn()} soundOn />);
    expect(video.muted).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /^Replay intro$/ }));
    expect(video.muted).toBe(false);
    rerender(<TitleScene onStart={vi.fn()} soundOn={false} />);
    expect(video.muted).toBe(true);
  });
  it("starts muted when the game opens", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const { container } = render(<TitleScene onStart={vi.fn()} />);
    const video = container.querySelector("video");
    expect(play).toHaveBeenCalledTimes(1);
    expect(video?.muted).toBe(true);
    expect(video?.currentTime).toBe(0);
    expect(video?.loop).toBe(false);
  });

  it("replays the same video from the beginning on every click", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const { container } = render(<TitleScene onStart={vi.fn()} />);
    const video = container.querySelector("video");
    if (!video) throw new Error("Intro video missing");
    for (const time of [5, 2]) {
      video.currentTime = time;
      fireEvent.ended(video);
      expect(video).toHaveClass("intro-film-rest");
      fireEvent.click(screen.getByRole("button", { name: /^Replay intro$/ }));
      expect(video).not.toHaveClass("intro-film-rest");
      expect(container.querySelector("video")).toBe(video);
      expect(video.currentTime).toBe(0);
    }
    expect(play).toHaveBeenCalledTimes(3);
  });
});