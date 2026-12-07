// Small synthesized sound design (ambient pad + interface cues). Browser only:
// call from event handlers, never during render.
type Cue = "click" | "step" | "success" | "sign";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { stop: () => void } | null = null;
let enabled = false;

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
  if (!c || !master || ambient) return;
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.056, c.currentTime + 3);
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  const oscs = [55, 82.5, 110.4, 164.8].map((f) => {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  lfo.start();
  filter.connect(gain).connect(master);
  ambient = {
    stop: () => {
      gain.gain.cancelScheduledValues(c.currentTime);
      gain.gain.linearRampToValueAtTime(0, c.currentTime + 0.4);
      window.setTimeout(() => {
        oscs.forEach((o) => o.stop());
        lfo.stop();
      }, 500);
    },
  };
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (on) {
    const c = ensure();
    void c?.resume();
    startAmbient();
  } else if (ambient) {
    ambient.stop();
    ambient = null;
  }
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
  if (cue === "click") tone(660, 0, 0.09, 0.08, "triangle");
  if (cue === "step") {
    tone(120, 0, 0.12, 0.14, "sine");
    tone(95, 0.16, 0.12, 0.12, "sine");
  }
  if (cue === "sign") {
    tone(392, 0, 0.3, 0.08, "triangle");
    tone(523.25, 0.12, 0.4, 0.08, "triangle");
  }
  if (cue === "success") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 0.09, "triangle"));
  }
}
