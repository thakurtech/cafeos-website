import type { Mood } from "../content/site.ts";

/** Brings the drawn Anna to life: she blinks, looks at what you touch, turns her head and shapes her mouth to her voice.
 * Her body and head are still drawings (public/guide/anna-*.svg), so a phone paints them once and only slides them; the eyes, brows and mouth are drawn here. */
type P = [number, number];
const NS = "http://www.w3.org/2000/svg", mix = (a: number, b: number, k: number) => a + (b - a) * k, mixP = (a: P[], b: P[], k: number) => a.map((p, i): P => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]), f = (n: number) => n.toFixed(1);
/** A line through two joined curves: start, two handles, middle, two handles, end. */
const curve = (p: P[], go = true) => `${go ? "M" : "L"}${f(p[0][0])} ${f(p[0][1])}C${p.slice(1).map((x) => `${f(x[0])} ${f(x[1])}`).join(" ")}`, back = (p: P[]) => [...p].reverse();
const EYES: { up: P[]; low: P[]; iris: P }[] = [
  { up: [[211, 156.5], [216, 149], [223, 145.5], [230, 145.6], [238, 145.8], [243.500, 151], [248, 157.5]], low: [[211, 156.5], [216, 159.6], [223, 161.6], [230, 161.6], [237, 161.6], [243, 160], [248, 157.5]], iris: [230, 153] },
  { up: [[280, 153.5], [285, 145], [292, 139.2], [299.500, 138.8], [307, 138.6], [313, 142], [318, 147]], low: [[280, 153.5], [286, 156], [293, 157], [300.500, 155.8], [308, 154.600], [313.500, 151], [318, 147]], iris: [298.500, 146.8] },
];
const LOOK: Record<Mood, { body: string; smile: number; open: number; brow: number; arch: number; squint: number; tilt: number }> = {
  idle: { body: "calm", smile: 0.35, open: 0, brow: 0, arch: 0, squint: 0, tilt: 0 }, think: { body: "calm", smile: 0.05, open: 0, brow: 1.2, arch: 2.6, squint: 0.08, tilt: 3.2 },
  talk: { body: "talk", smile: 0.4, open: 0.06, brow: 0.8, arch: 0, squint: 0, tilt: -1 }, point: { body: "talk", smile: 0.5, open: 0.06, brow: 1.8, arch: 0.6, squint: 0, tilt: 1.8 },
  cheer: { body: "joy", smile: 1, open: 0.62, brow: 2.6, arch: 0, squint: 0.42, tilt: 2.4 }, wave: { body: "joy", smile: 0.95, open: 0.42, brow: 2, arch: 0, squint: 0.3, tilt: -2.4 },
};
export type Anna = { mood: (m: Mood, talking: boolean) => void; free: () => void };

export function bring(box: HTMLElement, level: () => number, still: boolean): Anna {
  const live = box.querySelector("svg")!, head = box.querySelector<HTMLElement>(".an-head")!, el = (tag: string, at: Record<string, string | number>, into: Element = live) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); into.append(e); return e; };
  live.replaceChildren(); const id = `an${Math.random().toString(36).slice(2, 7)}`;
  const eyes = EYES.map((_, i) => {
    const clip = el("path", {}, el("clipPath", { id: `${id}e${i}` })), white = el("path", { fill: "#dfcfc5" }), g = el("g", { "clip-path": `url(#${id}e${i})` }), ball = el("g", {}, g);
    el("circle", { r: 7.2, fill: "#2a1710" }, ball); el("circle", { r: 5.4, fill: "#52301f" }, ball); el("circle", { r: 3.300, fill: "#0d0706" }, ball); const shade = el("path", { fill: "none", stroke: "#8a6a5c", "stroke-width": 4, opacity: 0.45 }, g); el("circle", { r: 1.700, cx: -2.200, cy: -2.500, fill: "#fff" }, ball);
    const lid = el("path", { fill: i ? "#b87f66" : "#c08a70" }), low = el("path", { fill: "none", stroke: "#7a4c3c", "stroke-width": 1.100, opacity: 0.7 }), lash = el("path", { fill: "none", stroke: "#170d0b", "stroke-width": 3.100, "stroke-linecap": "round" }), crease = el("path", { fill: "none", stroke: "#8a5744", "stroke-width": 1.200, opacity: 0.65 });
    return { clip, white, ball, shade, lid, low, lash, crease };
  });
  const brows = ["M204.500 140C209 132 217 129.500 225.500 130.300C234.500 131 243 133.200 250.500 137.600C243.500 138.300 236.500 139 229 137.800C221 136.300 212 136.600 204.500 140Z", "M272 135.500C281 129 292 123.800 303 122.300C312.500 121.300 320 126.500 326 137C318.500 131 311.500 128.800 304 129.600C294 130.800 283 133.500 272 135.500Z"].map((d) => el("path", { d, fill: "#2f1e19" }));
  const mouth = { clip: el("path", {}, el("clipPath", { id: `${id}m` })), inside: el("path", { fill: "#3d1114" }), g: el("g", { "clip-path": `url(#${id}m)` }), upper: el("path", { fill: "#a64f53" }), lower: el("path", { fill: "#bd6163" }), shine: el("path", { fill: "none", stroke: "#dc9390", "stroke-width": 2, "stroke-linecap": "round", opacity: 0.7 }), line: el("path", { fill: "none", stroke: "#5a2024", "stroke-width": 1.300, "stroke-linecap": "round" }) };
  const tongue = el("ellipse", { rx: 15, ry: 7, fill: "#b9595c" }, mouth.g), teeth = el("path", { fill: "#f6eee6" }, mouth.g);
  live.append(mouth.inside, mouth.g, mouth.lower, mouth.upper, mouth.shine, mouth.line);

  const now = { smile: 0.35, open: 0, wide: 1, brow: 0, arch: 0, squint: 0, tilt: 0, x: 0, y: 0, nod: 0, shut: 0 }, v = { tilt: 0, x: 0, y: 0, nod: 0 }; let want = LOOK.idle, talking = false, raf = 0, last = 0, t = 0, blink = 1.4, gx = 0, gy = 0, held = 0, wander = 2, loud = 0, vowel = 1, body = "";
  const pose = (name: string) => { if (name === body) return; body = name; box.querySelectorAll<HTMLElement>(".an-body").forEach((b) => b.classList.toggle("on", b.dataset.body === name)); };
  function draw() {
    EYES.forEach((e, i) => {
      const o = eyes[i], low = mixP(e.low, e.up, now.squint * 0.55), up = mixP(e.up, low, Math.min(0.97, 0.09 + now.shut + now.squint * 0.12)), all = `${curve(up)}${curve(back(low), false)}Z`;
      o.clip.setAttribute("d", all); o.white.setAttribute("d", all); o.shade.setAttribute("d", curve(up)); o.lash.setAttribute("d", curve(up)); o.low.setAttribute("d", curve(low)); o.lid.setAttribute("d", `${curve(e.up)}${curve(back(up), false)}Z`); o.crease.setAttribute("d", curve(e.up.map(([x, y], j): P => [x, y - [0, 3, 4.600, 4.800, 4.600, 3, 0][j] + now.shut * 1.500]))); o.ball.setAttribute("transform", `translate(${f(e.iris[0] + now.x * 4.200)} ${f(e.iris[1] + now.y * 2.400)})`);
      brows[i].setAttribute("transform", `translate(0 ${f(-now.brow - (i ? now.arch : -now.arch * 0.25) + now.squint)})`);
    });
    const o = now.open, s = now.smile, w = 30 + s * 5.500 - (1 - now.wide) * 9, cx = 271.500, L: P = [cx - w, 217.500 - s * 2.500 + o * 1.500], R: P = [cx + w, 211.500 - s * 3 + o * 1.500], mid = 217.500 + s * 1.200 - o * 1.500, drop = mid + o * 21, lipU = 4.800 - s * 1.300, lipL = 11.500 - s * 1.500 - o * 1.500;
    const inU: P[] = [L, [cx - w * 0.6, mix(L[1], mid, 0.75)], [cx - w * 0.28, mid + 0.200], [cx, mid], [cx + w * 0.28, mid - 1.800], [cx + w * 0.6, mix(R[1], mid, 0.6)], R], inL: P[] = [L, [cx - w * 0.72, mix(L[1], drop, 0.8)], [cx - w * 0.38, drop + 0.300], [cx, drop], [cx + w * 0.38, drop - 0.900], [cx + w * 0.72, mix(R[1], drop, 0.72)], R];
    const outU: P[] = [L, [cx - w * 0.6, mix(L[1], mid, 0.4) - lipU], [cx - w * 0.3, mid - lipU - 1.800], [cx - 0.500, mid - lipU + 0.600], [cx + w * 0.28, mid - lipU - 3.200], [cx + w * 0.6, mix(R[1], mid, 0.4) - lipU], R], outL: P[] = [L, [cx - w * 0.66, mix(L[1], drop, 0.9) + lipL * 0.45], [cx - w * 0.36, drop + lipL], [cx, drop + lipL], [cx + w * 0.38, drop + lipL - 0.800], [cx + w * 0.7, mix(R[1], drop, 0.85) + lipL * 0.45], R];
    const hole = `${curve(inU)}${curve(back(inL), false)}Z`; mouth.clip.setAttribute("d", hole); mouth.inside.setAttribute("d", hole); mouth.upper.setAttribute("d", `${curve(outU)}${curve(back(inU), false)}Z`); mouth.lower.setAttribute("d", `${curve(inL)}${curve(back(outL), false)}Z`); mouth.line.setAttribute("d", curve(inU)); mouth.line.setAttribute("opacity", f(Math.max(0.15, 1 - o * 4)));
    const bite = Math.min(9.500, 2.500 + o * 13); teeth.setAttribute("d", `${curve(inU)}${curve(back(inU.map(([x, y], j): P => [x, y + bite * [0, 0.75, 1, 1, 1, 0.75, 0][j]])), false)}Z`); tongue.setAttribute("cx", f(cx)); tongue.setAttribute("cy", f(drop + 2)); mouth.shine.setAttribute("d", `M${f(cx - 10)} ${f(drop + lipL * 0.5)}Q${f(cx)} ${f(drop + lipL * 0.62)} ${f(cx + 9)} ${f(drop + lipL * 0.46)}`);
    head.style.transform = `translate(${((now.x * 3.200) / 5.420).toFixed(2)}%, ${((now.y * 1.800 + now.nod) / 6.060).toFixed(2)}%) rotate(${now.tilt.toFixed(2)}deg)`;
  }
  function tick(ms: number) {
    raf = requestAnimationFrame(tick); const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016); if (last && ms - last < 15) return; last = ms; t += dt;
    blink -= dt; if (blink < 0) blink = Math.random() < 0.18 ? 0.34 : 2 + Math.random() * 3.400; const b = blink < 0.17 ? Math.sin((1 - blink / 0.17) * Math.PI) : 0; now.shut = Math.max(b, 0);
    held -= dt; wander -= dt; if (held < 0 && wander < 0) { wander = 1.300 + Math.random() * 2.600; const home = Math.random() < 0.6; gx = home ? 0 : Math.random() * 1.200 - 0.600; gy = home ? 0 : Math.random() * 0.700 - 0.400; }
    const heard = talking ? Math.min(1, level() * 7) : 0; loud = mix(loud, heard, 1 - Math.exp(-dt * (heard > loud ? 34 : 20))); if (talking && Math.random() < dt * 7) vowel = 0.35 + Math.random() * 0.65;
    const k = 1 - Math.exp(-dt * 13); now.wide = mix(now.wide, talking ? vowel : 1, k); now.open = mix(now.open, talking ? Math.max(0.02, loud * (0.5 + 0.3 * vowel)) : want.open, talking ? 1 - Math.exp(-dt * 30) : k); now.smile = mix(now.smile, talking ? want.smile * (0.55 + 0.45 * vowel) : want.smile, k); now.brow = mix(now.brow, want.brow + loud * 1.600, k); now.arch = mix(now.arch, want.arch, k); now.squint = mix(now.squint, want.squint, k);
    const spring = (key: "tilt" | "x" | "y" | "nod", to: number, stiff: number) => { v[key] += ((to - now[key]) * stiff - v[key] * 2 * Math.sqrt(stiff) * 0.75) * dt; now[key] += v[key] * dt; };
    spring("x", gx, 90); spring("y", gy, 90); spring("tilt", want.tilt + gx * 1.800 + Math.sin(t * 0.9) * 0.700 + (talking ? Math.sin(t * 2.700) * 1.100 : 0), 42); spring("nod", loud * 2.600 + Math.sin(t * 1.700) * 0.500, 130); draw();
  }
  const see = (e: PointerEvent) => { const r = box.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * 0.27), d = Math.hypot(x, y) || 1, far = Math.min(1, d / 160); gx = (x / d) * far; gy = (y / d) * far; held = e.pointerType === "mouse" ? 1.600 : 1.300; if (e.type === "pointerdown") blink = Math.min(blink, 0.9); };
  pose("calm"); draw(); const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting && !still) raf = requestAnimationFrame(tick); }); seen.observe(box);
  if (!still) { addEventListener("pointermove", see, { passive: true }); addEventListener("pointerdown", see, { passive: true }); }
  return { mood(m, says) { want = LOOK[m]; talking = says; pose(want.body); if (still) { Object.assign(now, { smile: want.smile, open: want.open, brow: want.brow, squint: want.squint }); draw(); } }, free() { cancelAnimationFrame(raf); seen.disconnect(); removeEventListener("pointermove", see); removeEventListener("pointerdown", see); } };
}
