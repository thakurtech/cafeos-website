import { Color, DirectionalLight, DoubleSide, BackSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShaderMaterial, SphereGeometry, Vector2, WebGLRenderer, CanvasTexture, type Material } from "three";
import { appScreen, bill, camera, corners, dish, giftCard, GREEN, HOT, INK, keep, kitchen, loadPictures, menu, PAINTS, passCard, stampCard, tableCard } from "./draw";
import { fx } from "../sound";
import * as make from "./things";

export type Dish = { photo: string; name: string; price: number };
export type Options = { link: string; calm: boolean; dishes: Dish[]; section: HTMLElement; ordered: (n: number[]) => void; painted: (i: number) => void; failed: () => void };
type Tween = { t: number; wait: number; ms: number; run: (k: number) => void; lane: string; end?: () => void };
type Drift = { o: Group | Mesh; x: number; y: number; z: number; s: number; deep: number };
export const STEPS = 7;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, k: number) => a + (b - a) * k, out = (k: number) => 1 - (1 - k) ** 3, both = (k: number) => k * k * (3 - 2 * k), back = (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const breathe = () => new Promise<void>((r) => setTimeout(r));
/** Room colours for each scene: middle, lower left, upper right. Scene 5 takes them from the colour the visitor picked. */
const ROOM = [["#f3f1ea", "#f6a57c", "#d3e3d4"], ["#d9450f", "#b83406", "#f0672f"], ["#1c6343", "#0e4029", "#2f8259"], ["#ffc55c", "#ffab3d", "#ffdc94"], ["", "", ""], ["#ffd3bf", "#ff9a72", "#ffe6d8"], ["#eef0eb", "#f0cdb4", "#d6e3d8"]];
const TINT = [["#cf420f", "#a93004", "#e8622c"], ["#2453a6", "#163a7d", "#3f70c8"], ["#1f6b45", "#114a2d", "#35895e"], ["#85305f", "#611c42", "#a74a7f"]];

/** The CafeOS film as a live 3D scene. The scroll moves through it, taps do things in it. */
export async function mountStory(canvas: HTMLCanvasElement, opt: Options) {
  await loadPictures(); make.forget();
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, 0.5, 80); await breathe(); scene.environment = studio(gl); scene.environmentIntensity = 0.86; await breathe();
  const key = new DirectionalLight("#fffaf4", 1.35); key.position.set(-5, 8, 9); key.castShadow = true; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; scene.add(key);
  const air = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: new Color() }, b: { value: new Color() }, c: { value: new Color() }, r: { value: 1 }, t: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: "varying vec2 v; uniform vec3 a, b, c; uniform float r, t; void main(){ vec2 p = (v - .5) * vec2(min(r, 1.6), 1.); float d = smoothstep(.95, 0., length(p - vec2(-.45 + .05 * sin(t), -.5))), e = smoothstep(1., 0., length(p - vec2(.5, .42 + .05 * cos(t)))); vec3 k = mix(a, b, .85 * d * d); k = mix(k, c, .85 * e * e); k = mix(k, c, .45 * smoothstep(.55, 0., length(p + vec2(0., .1)))); gl_FragColor = vec4(k + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 160., 1.);\n#include <colorspace_fragment>\n}" });
  const wall = new Mesh(new PlaneGeometry(2, 2), air); wall.frustumCulled = false; wall.renderOrder = -9; scene.add(wall);

  // ---- things
  const D = opt.dishes, order = D.map(() => 0), hand = () => { const n = order.some(Boolean) ? order : D.map((_, i) => (i < 2 ? 1 : 0)); const list = D.flatMap((d, i) => (n[i] ? [{ ...d, n: n[i] }] : [])); return { list, total: list.reduce((s, d) => s + d.n * d.price, 0) }; };
  const short = () => { const l = hand().list.map((d) => (d.n > 1 ? `${d.name} ×${d.n}` : d.name)); return l.length > 2 ? [l[0], `and ${l.length - 1} more`] : l; };
  const receipt = (): [string, number][] => { const l = hand().list.map((d): [string, number] => [d.n > 1 ? `${d.name} ×${d.n}` : d.name, d.n * d.price]); return l.length > 3 ? [l[0], l[1], [`${l.length - 2} more`, l.slice(2).reduce((s, x) => s + x[1], 0)]] : l; };
  const app = make.sheet(554, 1194), kds = make.sheet(1004, 656), print = make.sheet(520, 785), homes = PAINTS.map((_, i) => keep((g) => appScreen(g, i))), view = keep((g) => camera(g, opt.link)), list = keep(menu);
  app.paint((g) => { view(g); corners(g, 0); }); kds.paint((g) => kitchen(g, 0, short())); await breathe();
  const S = Array.from({ length: STEPS }, () => { const g = new Group(); g.visible = false; scene.add(g); return g; });
  const phone = make.phone(app), stand = make.stand(make.sheet(512, 688, (g) => tableCard(g, opt.link))); await breathe(); const cup = make.cup(HOT, INK), cup2 = make.cup(GREEN, "#fdfaf4"); await breathe();
  const tablet = make.tablet(kds), slip = make.slip(), box = make.gift(); await breathe(); const printer = make.printer(), roll = make.paper(print); printer.add(roll); roll.position.set(0, 1.02, 0.36); roll.feed(0.05);
  const cards = [make.flatCard(stampCard, "#fff6ea"), make.flatCard(passCard, "#1f5a45"), make.flatCard(giftCard, "#d2400d")], bag = make.bag(), sweet = make.donut(); await breathe();
  const phone2 = phone.clone(), all = { phone: phone.clone(), stand: stand.clone(), tablet: tablet.clone(), box: box.clone(), printer: printer.clone(), cup: cup.clone(), cup2 };
  const faces = D.map((d) => make.sheet(320, 404, (g) => dish(g, d.photo, d.name, d.price, 0))), tiles = faces.map((f, i) => { const t = make.tile(f); t.userData.dish = i; return t; }); await breathe();
  S[0].add(phone, stand, cup); S[1].add(...tiles); S[2].add(tablet, slip); S[3].add(printer); S[4].add(phone2); S[5].add(box, ...cards); S[6].add(bag, ...Object.values(all)); slip.visible = false;
  // things that float past at their own speed
  const drifts: Drift[][] = S.map(() => []), beans = make.beanShape(), brown = make.matte("#4a2716", { roughness: 0.42 });
  const float = (i: number, kind: string, x: number, y: number, z: number, s: number, deep: number) => { const o = kind === "bean" ? new Mesh(beans, brown) : kind === "donut" ? sweet.clone() : make.ball(kind); o.scale.setScalar(s); S[i].add(o); drifts[i].push({ o, x, y, z, s, deep }); };
  float(0, "bean", -0.42, 0.36, 1, 0.24, 1.5); float(0, "bean", 0.44, 0.3, -2, 0.26, 0.7); float(0, "donut", 0.42, -0.42, 1.6, 0.55, 1.9);
  float(1, "donut", 0.5, -0.46, 2, 0.5, 2.4); float(1, "bean", -0.42, -0.46, 2, 0.26, 2.2); float(1, "bean", 0.02, 0.44, -2, 0.24, 0.6);
  float(2, "#7f9f8b", 0.46, -0.36, -3, 1.2, 0.6); float(2, "#d9a878", -0.46, 0.34, -3, 0.85, 0.5); float(2, "bean", -0.4, -0.42, 1.5, 0.3, 2); float(2, "donut", 0.38, 0.42, 0, 0.42, 1.5);
  float(3, "#e3a24e", 0.48, 0.32, -3, 1, 0.6); float(3, "bean", -0.42, 0.2, 1, 0.28, 1.8); float(3, "donut", 0.42, -0.4, 1.4, 0.5, 2);
  float(4, "bean", -0.42, 0.38, 0.5, 0.3, 1.6); float(4, "donut", 0.42, -0.4, 1.2, 0.48, 2); float(5, "#e06f3e", 0.5, -0.3, -3, 1.2, 0.6); float(5, "bean", 0.42, 0.42, 0.6, 0.3, 1.8); float(5, "#e8bd92", -0.5, 0.36, -3, 0.95, 0.5); float(6, "donut", 0.05, -0.36, 1.8, 0.4, 1.3);

  // ---- state
  let q = 0, want = 0, now = -1, raf = 0, last = 0, clock = 0, seen = true, dead = false, tall = true, text = 0.25, vh = 8, vw = 4, paint = 0, open = 0, spin = 0, spinV = 0, spinTo = 0, dpr = 1, room = 0, roomTo = 0, rf = 0, high = 800, slow = 0, count = 0, lx = 0, ly = 0, tx = 0, ty = 0;
  const hops = S.map(() => ({ p: 0, v: 0 })), bump = D.map(() => ({ p: 0, v: 0 })), tweens: Tween[] = [], colours = [new Color(), new Color(), new Color()], mixer = new Color();
  const cut = (lane: string) => { for (let i = tweens.length; i--; ) if (tweens[i].lane === lane) tweens.splice(i, 1); };
  const tween = (lane: string, ms: number, run: Tween["run"], wait = 0, end?: () => void) => { if (opt.calm) { run(1); end?.(); return; } tweens.push({ t: 0, wait, ms, run, lane, end }); };
  const hop = (i: number, v = 4) => { hops[i].v += v; }, buzz = (n: number) => { if (!opt.calm) navigator.vibrate?.(n); };
  const wipe = (from: (g: CanvasRenderingContext2D) => void, to: (g: CanvasRenderingContext2D) => void, wait = 0, ms = 260) => tween("screen", ms, (k) => app.paint((g) => { from(g); g.save(); g.beginPath(); g.arc(277, 500, both(k) * 1000, 0, 7); g.clip(); to(g); g.restore(); }), wait);

  // ---- what happens when a scene arrives, and again when it is tapped
  const doing: (() => void)[] = [
    () => { cut("screen"); app.paint((g) => { view(g); corners(g, 0); }); tween("screen", 420, (k) => app.paint((g) => { view(g); corners(g, out(k)); }), 350, () => hop(0, 2.4)); wipe((g) => { view(g); corners(g, 1); }, list, 1000); },
    () => {},
    () => { cut("slip"); kds.paint((g) => kitchen(g, 0, short())); slip.visible = !opt.calm; tween("slip", 460, (k) => { const e = both(k), h = Math.sin(k * Math.PI); slip.position.set(mix(tall ? 1.6 : 3, -0.9, e), mix(-3.4, 0.2, e) + h * 0.5, mix(3, 0.4, e)); slip.rotation.set(-0.5 * h, h * 0.9, (1 - k) * 2.6); slip.scale.setScalar(mix(2, 1.1, e)); }, 120, () => { slip.visible = false; hop(2, -3); fx("bell"); tween("slip", 320, (k) => kds.paint((g) => kitchen(g, k, short()))); }); },
    () => { cut("bill"); print.paint((g) => bill(g, receipt(), hand().total)); roll.feed(0.05); fx("print"); tween("bill", 620, (k) => { roll.feed(mix(0.05, 1.62, k < 1 ? Math.floor(k * 14) / 14 : 1)); hops[3].v += k < 1 ? Math.sin(k * 95) * 0.35 : 0; }, 160); },
    () => { const a = paint; paint = (paint + 1) % PAINTS.length; pick(a); },
    () => { const to = open > 0.5 ? 0 : 1, from = open; cut("gift"); hop(5, 3.4); if (to) fx("sparkle"); tween("gift", to ? 720 : 340, (k) => { open = mix(from, to, k); }, to ? 90 : 0); },
    () => { hop(6, 3.5); },
  ];
  const did = (what: string, n = 0) => dispatchEvent(new CustomEvent("cafeos:did", { detail: { what, n } }));
  function pick(from: number) { did("paint", paint); fx("sweep", paint); cut("screen"); spinTo += Math.PI * 2; hop(4, 2.6); wipe(homes[from], homes[paint], 40, 300); opt.painted(paint); }
  function arrive(i: number) { if (i === now) return; const was = now; now = i; if (was >= 0) fx("whoosh", i); if (was === 5) { cut("gift"); open = 0; } if (i === 4) { cut("screen"); app.paint(homes[paint]); opt.painted(paint); return; } if (i === 5) { open = 0; if (roomTo) return; } doing[i](); // with the guide, the box waits for a tap
    }
  function add(i: number) { order[i] = (order[i] + 1) % 4; const d = D[i]; faces[i].paint((g) => dish(g, d.photo, d.name, d.price, order[i])); bump[i].v += 9; buzz(9); fx("note", i); opt.ordered([...order]); if (order[i]) did("dish", i); }

  // ---- where everything is, for a place q along the scroll
  const put = (o: Group | Mesh, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); };
  const bob = (n: number, a = 0.06) => (opt.calm ? 0 : Math.sin(clock * 1.5 + n * 1.7) * a);
  const poses: ((come: number, go: number) => void)[] = [
    (come, go) => { const f = -2.25, e = go * go; put(stand, (tall ? 0.72 : 0.95) + e * 4, f, -0.7, 0, -0.24 + spin * 0.4, 0, tall ? 1.12 : 1.4); put(cup, (tall ? -1.45 : 2.85) - (tall ? 1 : -1) * e * 4, f, -1.5, 0, 0.1 + spin, 0, tall ? 0.95 : 1.25); const s = tall ? 1.06 : 1.4; put(phone, mix(tall ? -0.62 : -1.05, 0, both(go)), mix(-0.35, 0, go) + bob(1), 1 + e * vh * 1.35, -0.06 * (1 - go), (0.26 + bob(2, 0.05)) * (1 - go) + spin, -0.06 * (1 - go), s); },
    (come, go) => tiles.forEach((t, i) => { const c = tall ? 2 : 3, x = (i % c) - (c - 1) / 2, y = Math.floor(i / c) - (D.length / c - 1) / 2, k = out(clamp(come * 1.5 - i * 0.07)), g = go * go * (1 + (i % 3) * 0.35), w = tall ? 1.52 : 1.66, b = bump[i].p; put(t, x * w * k * (1 + g * 2.2), (-y * (tall ? 1.74 : 2) + bob(i, 0.05)) * k * (1 + g * 2.2), (i % 2 ? 0.25 : -0.1) + g * vh * 1.6 + b * 0.8 - (1 - k) * 6, (1 - k) * 2 + ly * 0.1, spin + b * 1.2 + (1 - k) * 3 + ((i * 7) % 3 - 1) * 0.09, ((i * 5) % 3 - 1) * 0.05 + g * ((i % 2) - 0.5) * 2, (tall ? 0.94 : 1.1) * k * (1 + b * 0.12)); }),
    () => put(tablet, 0, bob(3) + 0.1, 0, -0.06, -0.16 + bob(4, 0.05) + spin, -0.03, tall ? 1.02 : 1.36),
    () => put(printer, 0, -2.1 + bob(5, 0.03), 0, 0.16, -0.32 + spin, hops[3].p * 0.05, tall ? 1.42 : 1.55),
    () => put(phone2, 0, bob(6), 0.4, -0.04, 0.24 + bob(7, 0.06) + spin, 0.05, tall ? 1.24 : 1.55),
    () => { const e = out(clamp(open * 1.9)), b = tall ? 1.12 : 1.2; put(box, 0, -2.6, 0, 0.2, 0.55 + spin, 0, b); box.lid.position.set(e * -1.25, 1.2 + Math.sin(e * Math.PI) * 1.3 - e * 0.35, -e * 1.5); box.lid.rotation.set(-e * 0.3, e * 0.5, e * 0.95);
      cards.forEach((c, i) => { const k = clamp((open - 0.12 - i * 0.12) / 0.6), u = back(k); c.visible = k > 0; put(c, mix(0, (i - 1) * 0.16, u), mix(-1.7, 1.75 - i * 0.98, u) + bob(i + 8, 0.05), mix(0, 0.3 + i * 0.4, u), -(1 - k) * 1.4, (1 - k) * (4 + i) + spin * 0.5, (1 - i) * 0.07 * u, mix(0.3, tall ? 1.12 : 1.22, u)); }); },
    (come) => { const w = (i: number) => back(clamp(come * 1.9 - i * 0.12)), s = tall ? 0.78 : 1, P: [Group, number[], number[]][] = [[bag, [0.2, -2.6, 0, 1.2], [0.45, -3.2, 0, 1.3]], [all.tablet, [-2.7, -1.2, 0.3, 1], [-1.35, -1, 0.24, 0.9]], [all.stand, [2.5, -1.2, -0.26, 1], [1.75, -1.7, -0.22, 1]], [all.phone, [-0.9, 0.6, 0.2, 0.78], [-0.45, 0.9, 0.14, 0.82]], [all.printer, [1.2, 1.1, -0.2, 0.66], [1.15, 1.2, -0.25, 0.68]], [all.box, [3.6, 0.6, -0.4, 0.7], [1.75, 2.8, -0.4, 0.66]], [all.cup, [-3.7, 0.9, -0.2, 0.75], [-1.9, 1.5, 0.1, 0.8]], [cup2, [-2, 1.2, 0.5, 0.68], [-1.3, 2.7, 0.4, 0.68]]];
      P.forEach(([o, a, b], i) => { const [x, z, r, k] = tall ? b : a, h = o === all.tablet ? 1.3 : o === all.phone ? 1.55 : 0, u = w(i); put(o, x * s, -1.9 * s - 0.1 + h * k * s - (1 - u) * 7, z * s, o === all.tablet ? -0.18 : o === all.phone ? -0.1 : 0, r + spin * 0.6 + (1 - u) * 2, 0, k * s); }); },
  ];
  function tick(t: number) {
    raf = 0; const ms = last ? t - last : 16; last = t; const dt = Math.min(ms, 40) / 1000; clock += dt;
    if (ms < 300 && ++count > 12) { slow = slow * 0.92 + ms * 0.08; if (slow > 40 && count > 40) { count = 13; slow = 16; // battery saver runs at 33 ms, and that is fine
      if (gl.shadowMap.enabled) { gl.shadowMap.enabled = key.castShadow = false; scene.traverse((o) => { if (o instanceof Mesh) (o.material as Material).needsUpdate = true; }); } else if (dpr > 1.5) { dpr = Math.max(1.5, dpr - 0.4); size(); } } }
    q = opt.calm ? Math.round(want) : Math.abs(want - q) < 0.0004 ? want : mix(q, want, 1 - Math.exp(-15 * dt)); arrive(clamp(Math.round(q), 0, STEPS - 1));
    for (const w of [...tweens]) { if (!tweens.includes(w)) continue; w.t += Math.min(ms, 50); if (w.t < w.wait) continue; const k = clamp((w.t - w.wait) / w.ms); if (k === 1) tweens.splice(tweens.indexOf(w), 1); w.run(k); if (k === 1) w.end?.(); }
    for (const s of [...hops, ...bump]) { s.v += (-s.p * 210 - s.v * 15) * dt; s.p += s.v * dt; }
    spinV += ((spinTo - spin) * 85 - spinV * 13) * dt; spin += spinV * dt; if (!held && Math.abs(spinTo - spin) < 0.002 && Math.abs(spinV) < 0.01 && spinTo) spin = spinTo = spinV = 0;
    if (room !== roomTo) { room = opt.calm || Math.abs(room - roomTo) < 0.5 ? roomTo : mix(room, roomTo, 1 - Math.exp(-9 * dt)); fit(); }
    lx = mix(lx, tx, 1 - Math.exp(-7 * dt)); ly = mix(ly, ty, 1 - Math.exp(-7 * dt));
    S.forEach((g, i) => {
      const d = q - i, near = opt.calm ? (d === 0 ? 1 : 0) : i === 0 ? 1 : clamp((d + 0.68) / 0.55), go = opt.calm || i === STEPS - 1 ? 0 : clamp((d - 0.26) / 0.6); g.visible = near > 0 && go < 1; if (!g.visible) return;
      const rise = i === 1 || i === STEPS - 1 ? 0 : (1 - out(near)) * -vh * 0.95, away = i < 2 ? 0 : go * go * (tall ? (i % 2 ? 1 : -1) * vw * 1.7 : vw * 0.9), cx = tall ? 0 : i === STEPS - 1 ? 0 : vw * 0.235, cy = (rf / 2) * vh + (i === STEPS - 1 ? (tall ? -0.13 : -0.12) * vh : tall ? -(text / 2 + (i === 0 ? 0.055 + (rf ? clamp((760 - high) / 1500, 0, 0.075) : 0) : i === 4 ? 0.045 : i === 5 ? 0.02 : 0.005)) * vh : 0);
      g.position.set(cx + away, cy + rise + hops[i].p * 0.3, 0); g.rotation.set(i === STEPS - 1 ? 0.26 : i === 0 ? 0.1 : (1 - near) * 0.5, i > 1 && i < STEPS - 1 ? (1 - out(near)) * -1.4 + go * (tall && i % 2 === 0 ? -1.2 : 1.2) : 0, 0); g.scale.setScalar(tall && i === 0 && rf ? clamp(((high - 345 - room) / (high - 345)) * ((1 - text) / (1 - text - rf)) * 1.04, 0.6, 1) : 1); poses[i](near, go);
      const show = clamp(1.35 - Math.abs(d) * 1.9); for (const f of drifts[i]) { const low = (tall ? f.y * 0.62 - 0.17 : f.y * 0.95) * (1 - rf) + rf / 2; f.o.visible = show > 0; f.o.position.set(f.x * vw * (tall ? 1 : 0.62) - away, low * vh + d * f.deep * vh * 0.22 + bob(f.x * 9, 0.1) - g.position.y, f.z); f.o.rotation.set(clock * 0.3 + f.x * 5, clock * 0.4 + d * 2, f.y * 4); f.o.scale.setScalar(f.s * show); }
    });
    const n = clamp(Math.floor(q), 0, STEPS - 1), m = Math.min(STEPS - 1, n + 1), k = both(clamp((q - n - 0.2) / 0.6)), of = (i: number) => (i === 4 ? TINT[paint] : ROOM[i]); [air.uniforms.a, air.uniforms.b, air.uniforms.c].forEach((u, i) => { colours[i].lerp(mixer.set(of(n)[i]).lerp(new Color(of(m)[i]), k), count < 3 ? 1 : 1 - Math.exp(-12 * dt)); u.value.copy(colours[i]); }); air.uniforms.t.value = clock * 0.5;
    cam.position.set(lx * 0.75, ly * 0.45, cam.position.z); cam.lookAt(0, 0, 0); gl.render(scene, cam); if (seen && !dead) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && seen && !dead) { last = 0; raf = requestAnimationFrame(tick); } };
  let top = 0, len = 1;
  function read() { want = clamp((scrollY - top) / len) * (STEPS - 1); }
  /** Everything above the guide's card: the scene gets smaller and moves up while she talks. */
  function fit() { const a = cam.aspect; rf = room / high; vh = tall ? Math.max(6.1 / Math.max(0.3, 1 - text - rf), 4.3 / a) : Math.max(5.9 / (1 - rf), 9.4 / a); vw = vh * a; cam.position.z = vh / 2 / Math.tan((14 * Math.PI) / 180); cam.updateProjectionMatrix(); }
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; tall = w / h < 1; const a = w / h; text = 200 / h; high = h; cam.aspect = a; fit(); air.uniforms.r.value = a; gl.setPixelRatio(Math.min(dpr, Math.max(1, Math.sqrt(2.6e6 / (w * h))))); gl.setSize(w, h, false); const r = opt.section.getBoundingClientRect(); top = r.top + scrollY; len = Math.max(1, r.height - h); read(); }

  // ---- fingers
  const ray = new Raycaster(), m = new Vector2(); let held: { x: number; y: number; moved: boolean; id: number } | null = null;
  const find = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); m.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(m, cam); const i = Math.max(0, now), hit = ray.intersectObjects(S[i].children.filter((c) => c.visible && !drifts[i].some((d) => d.o === c)), true)[0]; let o = hit?.object ?? null; while (o && o.userData.dish === undefined && o.parent && o.parent !== S[i]) o = o.parent; return o; };
  const down = (e: PointerEvent) => { if (!e.button) held = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; };
  const move = (e: PointerEvent) => { if (held?.id === e.pointerId) { const d = e.clientX - held.x; if (!held.moved && Math.abs(d) > 7) { held.moved = true; canvas.setPointerCapture(e.pointerId); } if (held.moved && !opt.calm) spinTo = d * 0.012; } else if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = 1 - (e.clientY / innerHeight) * 2; canvas.style.cursor = find(e) ? "pointer" : "grab"; } };
  const up = (e: PointerEvent) => { const h = held; held = null; if (!h || h.id !== e.pointerId) return; if (h.moved) { spinTo = Math.abs(spinV) > 7 ? Math.PI * 2 * Math.sign(spinV) : 0; return; } if (e.type !== "pointerup") return; const o = find(e); if (!o) return; if (now === 1) { if (o.userData.dish !== undefined) add(o.userData.dish as number); } else { buzz(9); if (now === 5 && open < 0.5) did("gift"); doing[now](); } };
  const make_room = (e: Event) => { roomTo = (e as CustomEvent<number>).detail; }; addEventListener("cafeos:room", make_room);
  let level: [number, number] | null = null; const tilt = (e: DeviceOrientationEvent) => { if (e.gamma === null || e.beta === null) return; level ??= [e.gamma, e.beta]; level[0] += (e.gamma - level[0]) * 0.015; level[1] += (e.beta - level[1]) * 0.015; tx = clamp((e.gamma - level[0]) / 14, -1, 1); ty = clamp((level[1] - e.beta) / 14, -1, 1); };
  if (!opt.calm && matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window && !("requestPermission" in DeviceOrientationEvent)) addEventListener("deviceorientation", tilt);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }), ro = new ResizeObserver(size), lost = (e: Event) => { e.preventDefault(); free(); opt.failed(); };
  dpr = Math.min(devicePixelRatio || 1, 2); size(); q = want;
  S.forEach((g) => (g.visible = true)); await gl.compileAsync(scene, cam); if (dead) return handle();
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("webglcontextlost", lost); addEventListener("scroll", read, { passive: true }); io.observe(canvas); ro.observe(canvas); ro.observe(opt.section); tick(performance.now());
  function handle() { return { colour: (i: number) => { if (i === paint) return; const a = paint; paint = i; pick(a); }, free }; }
  function free() {
    if (dead) return; dead = true; make.forget(); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("scroll", read); removeEventListener("cafeos:room", make_room); removeEventListener("deviceorientation", tilt); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); canvas.removeEventListener("webglcontextlost", lost);
    scene.traverse((o) => { if (!(o instanceof Mesh)) return; o.geometry.dispose(); if (o instanceof InstancedMesh) o.dispose(); for (const x of ([] as Material[]).concat(o.material)) { for (const v of Object.values(x)) if (v instanceof CanvasTexture) v.dispose(); x.dispose(); } }); scene.environment?.dispose(); gl.dispose();
  }
  return handle();
}

/** Soft light from big windows, for reflections. */
function studio(gl: WebGLRenderer) {
  const s = new Scene(), light = (x: number, y: number, z: number, w: number, h: number, c: string, k: number) => { const p = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
  s.add(new Mesh(new SphereGeometry(30, 16, 12), new MeshBasicMaterial({ color: new Color("#dadad6"), side: BackSide })));
  light(-9, 9, 7, 9, 7, "#fff6ec", 6); light(11, 5, 5, 3, 11, "#ffffff", 5); light(0, 14, -3, 16, 5, "#ffffff", 4); light(-13, 0, -3, 3, 14, "#ffffff", 3); light(14, -3, -6, 6, 12, "#1b1d1c", 1); light(0, -12, 4, 26, 16, "#b9a48c", 0.7);
  const p = new PMREMGenerator(gl), t = p.fromScene(s, 0.04).texture; p.dispose(); return t;
}
