import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const oscillator = vi.fn();
const disconnect = vi.fn();
const parameter = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
class Context {
  currentTime = 0;
  destination = {};
  resume = vi.fn().mockResolvedValue(undefined);
  createGain() {
    const node = { gain: parameter(), disconnect, connect: vi.fn() };
    node.connect.mockReturnValue(node);
    return node;
  }
  createOscillator() {
    oscillator();
    const node = { type: "sine", frequency: parameter(), connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    node.connect.mockReturnValue(node);
    return node;
  }
}
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal("AudioContext", Context);
  oscillator.mockClear();
  disconnect.mockClear();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Peaceful background audio", () => {
  it("title starts no ambient track or birds", async () => {
    const { setSoundEnabled } = await import("@/lib/game/sound");
    const audio = vi.spyOn(window, "Audio");
    setSoundEnabled(true);
    vi.advanceTimersByTime(60000);
    expect(oscillator).not.toHaveBeenCalled();
    expect(audio).not.toHaveBeenCalled();
    setSoundEnabled(false);
    audio.mockRestore();
  });
  it("walk has sparse chirps with silence between them, no music", async () => {
    const { setSoundEnabled, setSoundScene } = await import("@/lib/game/sound");
    setSoundScene("walk");
    setSoundEnabled(true);
    vi.advanceTimersByTime(8999);
    expect(oscillator).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(oscillator).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(15999);
    expect(oscillator).toHaveBeenCalledTimes(3);
    setSoundEnabled(false);
  });
  it("mute cancels scheduled birds immediately", async () => {
    const { setSoundEnabled, setSoundScene } = await import("@/lib/game/sound");
    setSoundScene("walk");
    setSoundEnabled(true);
    setSoundEnabled(false);
    vi.advanceTimersByTime(60000);
    expect(oscillator).not.toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalled();
  });
  it("returning to title cancels birds and leaves interface sounds enabled", async () => {
    const { setSoundEnabled, setSoundScene, playCue } = await import("@/lib/game/sound");
    setSoundScene("walk");
    setSoundEnabled(true);
    setSoundScene("title");
    vi.advanceTimersByTime(60000);
    expect(oscillator).not.toHaveBeenCalled();
    playCue("click");
    expect(oscillator).toHaveBeenCalledTimes(2);
    setSoundEnabled(false);
  });
});