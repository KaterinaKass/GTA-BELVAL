import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const start = vi.fn();
const audioBuffer = {};
class Context {
  currentTime = 1;
  state = "running";
  destination = {};
  resume = vi.fn().mockResolvedValue(undefined);
  decodeAudioData = vi.fn().mockResolvedValue(audioBuffer);
  createGain() {
    const node = { gain: { value: 0, setValueAtTime: vi.fn() }, connect: vi.fn() };
    node.connect.mockReturnValue(node);
    return node;
  }
  createBufferSource() {
    const node = { buffer: null, connect: vi.fn(), start };
    node.connect.mockReturnValue(node);
    return node;
  }
}

beforeEach(() => {
  vi.resetModules();
  start.mockClear();
  vi.stubGlobal("AudioContext", Context);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }));
});
afterEach(() => vi.unstubAllGlobals());

describe("Immediate pen recording", () => {
  it.each([ ["pen", 0.12], ["sign", 0.9] ] as const)("%s starts at the audible beginning without waiting", async (cue, duration) => {
    const { preloadPenSound, setSoundEnabled, playCue } = await import("@/lib/game/sound");
    await preloadPenSound();
    setSoundEnabled(true);
    playCue(cue);
    expect(start).toHaveBeenCalledExactlyOnceWith(0, 0, duration);
    expect(fetch).toHaveBeenCalledTimes(1);
    setSoundEnabled(false);
  });
  it("mute prevents both kinds of signing sound", async () => {
    const { preloadPenSound, setSoundEnabled, playCue } = await import("@/lib/game/sound");
    await preloadPenSound();
    setSoundEnabled(false);
    playCue("pen");
    playCue("sign");
    expect(start).not.toHaveBeenCalled();
  });
});