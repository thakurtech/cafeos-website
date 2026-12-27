/** Sound for the homepage. It is off until the visitor turns it on, and every sound here except the voice and the music is made on the spot. */
export type Fx = "tap" | "note" | "whoosh" | "bell" | "print" | "sweep" | "sparkle" | "flip";

/** The name of the recording for a line. If the words change, the name changes, and tests/logic.test.ts asks for a new recording. */
export const voiceFile = (line: string) => { let h = 5381; for (let i = 0; i < line.length; i++) h = ((h * 33) ^ line.charCodeAt(i)) >>> 0; return `${h.toString(36)}.mp3`; };

let on = false, ctx: AudioContext | null = null, out: GainNode, music: GainNode, listen: AnalyserNode, loop: AudioBufferSourceNode | null = null, voice: AudioBufferSourceNode | null = null, turn = 0, held = false;
const told = new Set<() => void>(), kept = new Map<string, Promise<AudioBuffer>>(), scale = [0, 2, 4, 7, 9, 12, 14, 16], hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const load = (src: string) => { if (!kept.has(src)) { const p = fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.arrayBuffer(); }).then((b) => ctx!.decodeAudioData(b)); p.catch(() => kept.delete(src)); kept.set(src, p); } return kept.get(src)!; };
const ease = (g: GainNode, to: number, s = 0.25) => { g.gain.cancelScheduledValues(ctx!.currentTime); g.gain.setTargetAtTime(to, ctx!.currentTime, s / 3); };

function wake() {
  if (!ctx) { ctx = new AudioContext(); const press = ctx.createDynamicsCompressor(); out = ctx.createGain(); music = ctx.createGain(); listen = ctx.createAnalyser(); listen.fftSize = 512; music.gain.value = 0; out.connect(press); music.connect(out); press.connect(ctx.destination); document.addEventListener("visibilitychange", () => { if (document.hidden) void ctx!.suspend(); else if (on && !held) void ctx!.resume(); }); }
  void ctx.resume();
  if (!loop) { loop = ctx.createBufferSource(); const me = loop; void load("/voice/music.mp3").then((b) => { if (loop !== me || !on) return; me.buffer = b; me.loop = true; me.loopStart = 0.5; me.loopEnd = 8.5; me.connect(music); me.start(0, 0.5); ease(music, 0.16, 1.5); }).catch(() => { loop = null; }); }
}
export const sound = {
  get on() { return on; },
  watch: (f: () => void) => { told.add(f); return () => { told.delete(f); }; },
  set(v: boolean) {
    on = v; try { localStorage.setItem("cafeos-sound", v ? "1" : "0"); } catch {}
    if (v) { held = false; wake(); out.gain.value = 1; } else if (ctx) { hush(); loop?.disconnect(); loop = null; void ctx.suspend(); }
    told.forEach((f) => f());
  },
  /** A returning visitor who had sound on gets it back at their first tap, because browsers need one. */
  again() { let was = false; try { was = localStorage.getItem("cafeos-sound") === "1"; } catch {} if (!was || on) return () => {}; const go = () => { off(); if (!on) sound.set(true); }, off = () => removeEventListener("pointerup", go); addEventListener("pointerup", go); return off; },
  /** Quiet while the video has the floor. */
  hold(v: boolean) { held = v; if (!ctx || !on) return; if (v) { hush(); void ctx.suspend(); } else void ctx.resume(); },
};
type Line = { line: string; over: () => void; begin: (seconds: number) => void };
let busy = false, next: Line | null = null;
export function hush() { turn++; next = null; busy = false; try { voice?.stop(); } catch {} voice = null; if (ctx && on) ease(music, 0.16, 0.6); }
/** Forgets the line that is waiting, but lets her finish the one she is saying. */
export const forget = () => { next = null; };
function play({ line, over, begin }: Line) {
  const me = ++turn; busy = true; const end = () => { if (turn !== me) return; voice = null; busy = false; over(); if (next) { const n = next; next = null; play(n); } else if (on) ease(music, 0.16, 0.8); };
  void load(`/voice/${voiceFile(line)}`).then((b) => { if (turn !== me || !on) return; const v = ctx!.createBufferSource(); v.buffer = b; v.connect(out); v.connect(listen); ease(music, 0.05, 0.2); v.onended = end; voice = v; v.start(); begin(b.duration); }).catch(end);
}
/** Says a line. She never stops in the middle of a sentence: a new line waits for the one before it, and only the newest one waits.
 * begin gets the length when her voice starts, over is called when it ends. */
export function speak(line: string, over: () => void = () => {}, begin: (seconds: number) => void = () => {}): "now" | "later" | false {
  if (!on || !ctx) return false; const l = { line, over, begin }; if (busy) { next = l; return "later"; } play(l); return "now";
}
const wave = new Float32Array(512);
/** How loud she is right now, so her face can keep up. */
export const level = () => { if (!on || !ctx || !voice) return 0; listen.getFloatTimeDomainData(wave); let s = 0; for (const x of wave) s += x * x; return Math.sqrt(s / 512); };
export const ready = (line: string) => { if (on && ctx) void load(`/voice/${voiceFile(line)}`).catch(() => {}); };

function tone(f: number, at: number, len: number, vol: number, type: OscillatorType = "sine", to = f) { const c = ctx!, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); }
let hiss: AudioBuffer | null = null;
function air(at: number, len: number, vol: number, from: number, to: number, q = 0.8) { const c = ctx!, t = c.currentTime + at; if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = hiss; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f).connect(g).connect(out); n.start(t, Math.random() * 0.5, len + 0.05); }
/** All in D major, so they sit on the music. n picks the note. */
export function fx(kind: Fx, n = 0) {
  if (!on || !ctx || held || document.hidden) return;
  if (kind === "tap") tone(900, 0, 0.05, 0.08, "sine", 600);
  if (kind === "note") { const f = hz(74 + scale[n % scale.length]); tone(f, 0, 0.7, 0.2); tone(f * 2, 0, 0.35, 0.07); tone(f * 3, 0, 0.12, 0.05); }
  if (kind === "whoosh") { air(0, 0.42, 0.16, 400, 2400); tone(hz(50 + scale[n % scale.length]), 0.12, 0.5, 0.09); }
  if (kind === "bell") [0, 0.16].forEach((d) => { tone(hz(93), d, 0.9, 0.12); tone(hz(93) * 2.76, d, 0.4, 0.05); });
  if (kind === "print") { for (let i = 0; i < 14; i++) air(i * 0.045, 0.03, 0.2, 2600, 1800, 2.5); air(0.68, 0.09, 0.3, 5200, 2600, 1); }
  if (kind === "sweep") [0, 4, 7, 12].forEach((x, i) => tone(hz(62 + scale[n % 4] + x), i * 0.045, 0.6, 0.09, "triangle"));
  if (kind === "sparkle") [0, 2, 4, 5, 7].forEach((x, i) => { const f = hz(74 + scale[x]); tone(f, 0.05 + i * 0.07, 0.8, 0.12); tone(f * 2, 0.05 + i * 0.07, 0.4, 0.05); });
  if (kind === "flip") { air(0, 0.1, 0.16, 1800 + n * 250, 900 + n * 250, 1.4); tone(hz(69 + scale[n % scale.length]), 0.03, 0.2, 0.06, "triangle"); }
}
