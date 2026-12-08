// Sparse peaceful birds + interface cues. Title music belongs to its video. Browser only:
// call from event handlers, never during render.
import penRecording from "@/assets/pen-signing.mp3.asset.json";
import type { CrewId } from "./scenarios";

type Cue = "click" | "step" | "success" | "sign" | "select" | "pen" | "need" | "task" | "crew";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { stop: () => void } | null = null;
let enabled = false;
let soundScene: "title" | "walk" = "title";
const playingClips = new Set<HTMLAudioElement>();
let lastPen = -1;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  return ctx;
}

function startAmbient() {
  const c = ensure();
  if (!c || !master || ambient || soundScene === "title") return;
  const bus = c.createGain();
  bus.connect(master);
  let timer = 0;
  let stopped = false;
  const chirp = () => {
    if (stopped) return;
    // Brief, quiet bird-like whistles; long silence between each small group.
    for (let i = 0; i < 3; i++) {
      const voice = c.createOscillator();
      const gain = c.createGain();
      const t = c.currentTime + i * 0.19;
      voice.type = "sine";
      voice.frequency.setValueAtTime(2200 + i * 170, t);
      voice.frequency.exponentialRampToValueAtTime(3900 - i * 150, t + 0.045);
      voice.frequency.exponentialRampToValueAtTime(2600, t + 0.13);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.026, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      voice.connect(gain).connect(bus);
      voice.start(t);
      voice.stop(t + 0.15);
    }
    timer = window.setTimeout(chirp, 16000 + Math.random() * 10000);
  };
  timer = window.setTimeout(chirp, 9000);
  ambient = { stop: () => { stopped = true; window.clearTimeout(timer); bus.disconnect(); } };
}

export function setSoundScene(scene: "title" | "walk") {
  if (soundScene === scene) return;
  soundScene = scene;
  ambient?.stop();
  ambient = null;
  if (enabled && scene === "walk") startAmbient();
}

let penBuffer: AudioBuffer | null = null;
let penLoading: Promise<void> | null = null;
export function preloadPenSound(): Promise<void> {
  if (penBuffer) return Promise.resolve();
  if (penLoading) return penLoading;
  const c = ensure();
  if (!c) return Promise.resolve();
  penLoading = fetch(penRecording.url)
    .then((r) => { if (!r.ok) throw new Error("Pen audio unavailable"); return r.arrayBuffer(); })
    .then((data) => c.decodeAudioData(data))
    .then((buffer) => { penBuffer = buffer; })
    .catch(() => { penLoading = null; });
  return penLoading;
}

/** Soft rising score ticks last exactly as long as the results count-up. */
export function playResultsCue(): () => void {
  if (!enabled || !ensure() || !ctx || !master) return () => {};
  const c = ctx;
  const bus = c.createGain();
  bus.connect(master);
  for (let i = 0; i < 12; i++) {
    const oscillator = c.createOscillator();
    const envelope = c.createGain();
    const t = c.currentTime + i * 0.13;
    oscillator.type = "sine";
    oscillator.frequency.value = 440 * 2 ** (i / 18);
    envelope.gain.setValueAtTime(0.045, t);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(t);
    oscillator.stop(t + 0.1);
  }
  const timer = window.setTimeout(() => bus.disconnect(), 1650);
  return () => { window.clearTimeout(timer); bus.disconnect(); };
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (master && ctx) master.gain.setValueAtTime(on ? 0.5 : 0, ctx.currentTime);
  if (!on) {
    for (const clip of playingClips) clip.pause();
    playingClips.clear();
  }
  if (on) {
    const c = ensure();
    void c?.resume();
    startAmbient();
  } else if (ambient) {
    ambient.stop();
    ambient = null;
  }
}

/** One quiet role-specific effect per tick; unticking or leaving cancels it. */
export function playCrewCue(id: CrewId): () => void {
  if (!enabled || !ensure()) return () => {};
  // Original audio is embedded in her video to avoid independent-load delay.
  if (id === "ekaterina") return () => {};
  const c = ctx;
  if (!c || !master) return () => {};
  const bus = c.createGain();
  bus.gain.value = 0.45;
  bus.connect(master);
  const notes = id === "denis" ? [880, 1046, 1320] : [659, 880, 1318];
  if (id === "jean-paul") {
    // Two short filtered-noise bursts: a camera shutter, not a voice.
    const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * 0.16), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.018));
    for (const delay of [0, 0.13]) {
      const source = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = 0.2;
      source.buffer = buffer;
      source.connect(gain).connect(bus);
      source.start(c.currentTime + delay);
    }
  } else {
    notes.forEach((freq, i) => {
      const oscillator = c.createOscillator();
      const gain = c.createGain();
      const t = c.currentTime + i * (id === "denis" ? 0.075 : 0.13);
      oscillator.type = id === "denis" ? "square" : "sine";
      oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      oscillator.connect(gain).connect(bus);
      oscillator.start(t);
      oscillator.stop(t + 0.3);
    });
  }
  const cleanup = window.setTimeout(() => bus.disconnect(), 1000);
  return () => {
    window.clearTimeout(cleanup);
    bus.disconnect();
  };
}

function tone(freq: number, start: number, dur: number, vol: number, type: OscillatorType) {
  const c = ctx;
  if (!c || !master) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function playCue(cue: Cue) {
  if (!enabled || !ensure()) return;
  if (ctx?.state === "suspended") void ctx.resume();
  if ((cue === "pen" || cue === "sign") && ctx && master && ctx.currentTime - lastPen > 0.07) {
    lastPen = ctx.currentTime;
    if (penBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = penBuffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.65;
      source.connect(gain).connect(master);
      // Skip the recording's first 30 ms of silence so the scratch starts with the stroke.
      source.start(0, 0.03, cue === "sign" ? 0.9 : 0.12);
    } else void preloadPenSound();
  }
  if (cue === "select") {
    tone(330, 0, 0.08, 0.035, "triangle");
    tone(660, 0.06, 0.13, 0.03, "sine");
  }
  if (cue === "click") {
    tone(660, 0, 0.07, 0.1, "triangle");
    tone(880, 0.035, 0.1, 0.07, "sine");
  }
  if (cue === "step") {
    tone(120, 0, 0.12, 0.14, "sine");
    tone(95, 0.16, 0.12, 0.12, "sine");
  }
  if (cue === "need") tone(440, 0, 0.11, 0.07, "triangle");
  if (cue === "task") {
    tone(740, 0, 0.065, 0.06, "sine");
    tone(988, 0.04, 0.08, 0.045, "sine");
  }
  if (cue === "crew") tone(294, 0, 0.07, 0.04, "triangle");
  if (cue === "success") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 0.09, "triangle"));
  }
}
