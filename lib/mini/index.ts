import { CanvasTexture, Color, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { fx } from "../sound";
import { kit } from "./kit";
import { GROUPS, load } from "./load";

/* The small cafe at /start. It wears the visitor's name and colour, plays a busy evening, and is the map of everything there is to see.
 * The shapes and the light come from scripts/cafe. What happens where is here; every word is in content/tour.ts. */

export const SPOTS = ["sign", "scooter", "table", "kitchen", "till", "menu", "regulars", "desk", "safe", "door", "roof"] as const;
export type Spot = (typeof SPOTS)[number];
export type Toy = "cat" | "guest" | "anna" | "owner" | "cook" | "singer" | "rider";
export type Act = "open" | "order" | "serve" | "ride" | "rush" | "party" | "close";
export type Bubble = { id: number; text: string; pic?: string };
export type Dress = { main: string; deep: string; mid: string };
export type Options = { calm: boolean; tap: (what: Spot | Toy) => void; bubbles: (b: Bubble[]) => void; clock: (part: number) => void; failed: () => void };

const F0 = 0.21, F1 = 4.03, F2 = 7.09, P = (x: number, y: number, z: number) => new Vector3(x, z, -y), mix = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = (k: number) => 1 - (1 - k) ** 3, both = (k: number) => k * k * (3 - 2 * k), rad = Math.PI / 180;
/** Where the camera looks, how much it has to show, and from which side. */
type View = { at: Vector3; w: number; h: number; yaw: number; tilt: number };
const view = (x: number, y: number, z: number, w: number, h: number, yaw = 0, tilt = 7): View => ({ at: P(x, y, z), w, h, yaw: yaw * rad, tilt: tilt * rad });
const ALL = view(0, 1.2, 4.75, 11.1, 12.1, -9, 8);
/** Every place: its view, where its pin points, the box a finger can hit, and where Anna stands and looks. */
const PLACE: Record<Spot, { view: View; pin: Vector3; box: number[]; anna: Vector3; yaw: number }> = {
  sign: { view: view(0, 0, 3.5, 10.9, 4.6, -4, 4), pin: P(-4.55, -0.45, 3.98), box: [-5.5, 5.5, 3, 4.05, -0.6, 0], anna: P(-0.4, -1.35, 0), yaw: 18 }, scooter: { view: view(3.3, -0.8, 0.95, 4.8, 3.6, -14, 9), pin: P(3.25, -1.5, 0.3), box: [2.3, 4.9, -0.1, 1.6, -2.2, -0.9], anna: P(2.05, -1.3, 0), yaw: 60 },
  table: { view: view(-1.2, 1.2, 1.25, 4.4, 3.2, -10, 11), pin: P(-0.75, 1.3, 0.86), box: [-5, 1.05, 0.2, 2.9, 0, 4.6], anna: P(-2.35, 0.35, F0), yaw: 48 }, kitchen: { view: view(3.85, 2.4, 1.5, 3.6, 3.2, -4, 8), pin: P(4.35, 3.0, 0.98), box: [3, 5, 0.2, 2.9, 0, 4.7], anna: P(3.0, 0.7, F0), yaw: 40 },
  till: { view: view(1.9, 2.2, 1.4, 4, 3.1, 10, 9), pin: P(1.85, 1.6, 0.78), box: [1.05, 3, 0.2, 2.9, 0.9, 4.7], anna: P(0.72, 1.1, F0), yaw: 52 }, menu: { view: view(-2.2, 4.2, 1.75, 4.2, 2.4, 0, 6), pin: P(-2.55, 4.55, 0.92), box: [-3.6, -1.1, 1.3, 2.5, 4.4, 4.8], anna: P(-0.85, 4.15, F0), yaw: -40 },
  regulars: { view: view(2.4, 3, 5.25, 5.1, 3, 6, 7), pin: P(2.2, 3.6, 5.3), box: [-0.1, 5, 4, 6.7, 0, 4.7], anna: P(0.72, 2.9, F1), yaw: 40 }, desk: { view: view(-2.9, 3.2, 5.2, 4.3, 2.9, -6, 7), pin: P(-3.1, 4.2, 5.62), box: [-5, -1.4, 4, 6.7, 0, 4.7], anna: P(-3.95, 3.0, F1), yaw: 62 },
  safe: { view: view(-1.3, 3.6, 5.25, 2.9, 2.5, -11, 7), pin: P(-0.95, 4.1, 5.0), box: [-1.4, -0.3, 4, 5.2, 3.6, 4.7], anna: P(-2.0, 3.7, F1), yaw: 40 }, door: { view: view(-3.9, 0, 1.25, 4.4, 3.4, 14, 8), pin: P(-4.25, 0, 0.72), box: [-5.1, -3.3, 0, 2.95, -0.9, 0.35], anna: P(-2.0, -1.2, 0), yaw: -52 },
  roof: { view: view(0.1, 2.6, 8.2, 8.4, 4.4, -8, 9), pin: P(3.05, 2.9, 8.95), box: [-5.1, 5.1, 7.05, 10.4, 0, 4.7], anna: P(0.55, 2.2, F2), yaw: 25 },
};
const HOME = { at: P(0.48, -1.4, 0), yaw: -6 };
/** Chairs people sit on: place, side they face, and the floor of the seat. The first two are table four. */
const SEATS: [Vector3, number][] = [[P(-1.95, 1.25, F0 + 0.5), 52], [P(-0.15, 1.25, F0 + 0.5), -52], [P(-2.72, 2.95, F0 + 0.5), -48], [P(-0.05, 3.4, F0 + 0.5), -40], [P(1.71, 3.86, F1 + 0.55), 10], [P(-4.55, 2.7, F0 + 0.53), 58], [P(2.69, 3.86, F1 + 0.55), -12], [P(-4.0, 1.97, F2 + 0.5), 48], [P(-1.9, 1.97, F2 + 0.5), -48], [P(-1.85, 3.4, F0 + 0.5), 42], [P(4.12, 2.5, F1 + 0.5), -40], [P(-2.95, 3.47, F2 + 0.5), 0]];
/** Where a dish stands for each of them. */
const DISH: Vector3[] = [P(-1.33, 1.28, F0 + 0.8), P(-0.77, 1.28, F0 + 0.8), P(-3.32, 2.95, F0 + 0.8), P(-0.66, 3.3, F0 + 0.8), P(1.95, 2.72, F1 + 0.43), P(-3.95, 2.75, F0 + 0.8), P(2.5, 2.65, F1 + 0.43), P(-3.45, 2.15, F2 + 0.8), P(-2.45, 2.15, F2 + 0.8), P(-1.22, 3.42, F0 + 0.8), P(2.62, 2.45, F1 + 0.43), P(-2.95, 2.95, F2 + 0.8)];
/** On top of the safe: what goes to the apps, and what CafeOS costs. */
const APPS: [number, number][] = [[-1.09, 4.08], [-1.09, 4.4], [-0.77, 4.4], [-1.09, 3.77]], US: [number, number] = [-0.62, 3.95];
const RAIL = (i: number) => P(3.4 + i * 0.245, 1.16 + (i % 2) * 0.03, 2.5), WHITE = new Color("#ffffff"), GOLD = new Color("#ffc94a"), ROSE = new Color("#ff7d86"), PARTY = ["#ffc94a", "#ff7d86", "#7fd0a2", "#8fb4ff", "#fff3df"].map((c) => new Color(c));

type Hop = { a: Vector3; b: Vector3; t: number; ms: number; high: number; bulge: number };
type Doll = { who: number; wears: string[]; p: Vector3; yaw: number; to: number; size: number; grow: number; lift: number; flat: number; jump: number; trip: Hop[]; done?: () => void; aim: Vector3 | null; wave: number; hold: string; seed: number; toy: Toy; sit: number };
type Bit = { p: Vector3; v: Vector3; age: number; life: number; pic: number; color: Color; size: number; spin: number; vs: number; g: number };

export async function mountMini(canvas: HTMLCanvasElement, opt: Options) {
  const files = await load((navigator as { deviceMemory?: number }).deviceMemory! <= 3), gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); gl.setClearColor(0, 0);
  const scene = new Scene(), cam = new PerspectiveCamera(20, 1, 1, 160), K = kit(files, scene), font = getComputedStyle(document.body).fontFamily;

  // ---- the name on the front, and the owner's screen upstairs
  const plate = (w: number, h: number, W: number, H: number, at: Vector3) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true })); m.position.copy(at); scene.add(m); return { m, t, g: c.getContext("2d")!, W, H, mat: m.material as MeshBasicMaterial }; };
  const sign = plate(10.2, 0.8, 2048, 160, P(0, -0.445, 3.485)), screen = plate(1.03, 0.59, 512, 293, P(-2.75, 4.262, F1 + 1.28)); let long = 0, blank = true, pop = 0, name = "";
  function write(text: string) { const g = sign.g, t = text.trim() || "Your cafe"; blank = !text.trim(); g.clearRect(0, 0, 2048, 160); let s = 150; do { g.font = `800 ${s}px ${font}`; g.letterSpacing = `${-s * 0.035}px`; s -= 3; } while (g.measureText(t).width > 1940 && s > 40); long = g.measureText(t).width / 2048; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fff"; g.fillText(t, 1024, 80 + s * 0.345); sign.t.needsUpdate = true; if (text !== name) pop = 1; name = text; }
  let taken = -1, total = 0, main = "#d2400d"; const curve = [0.06, 0.05, 0.3, 0.1, 0.24, 0.4, 0.2, 0.34, 0.62, 0.95, 0.8, 0.52, 0.7, 0.9];
  function report(k: number, force = false) { const v = Math.round(total * k); if (!force && Math.abs(v - taken) < Math.max(20, total * 0.012) && !(k === 1 && v !== taken)) return; taken = v; const g = screen.g; g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 293); g.fillStyle = "#59645f"; g.font = `700 27px ${font}`; g.fillText("Taken today", 32, 52); g.fillStyle = "#141a17"; g.font = `800 82px ${font}`; g.letterSpacing = "-4px"; g.fillText(`₹${v.toLocaleString("en-IN")}`, 29, 130); g.letterSpacing = "0px";
    const n = Math.max(2, Math.ceil(curve.length * clamp(k, 0.15, 1))), X = (i: number) => 32 + (i / (curve.length - 1)) * 448, Y = (i: number) => 270 - curve[i] * 104; g.beginPath(); g.moveTo(X(0), 276); for (let i = 0; i < n; i++) g.lineTo(X(i), Y(i)); g.lineTo(X(n - 1), 276); g.fillStyle = main; g.globalAlpha = 0.24; g.fill(); g.globalAlpha = 1; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(X(i), Y(i)); g.strokeStyle = main; g.lineWidth = 7; g.lineJoin = "round"; g.stroke(); screen.t.needsUpdate = true; }

  // ---- time
  let raf = 0, last = 0, clock = 0, seen = false, dead = false, slow = 0, count = 0, dpr = 2, W = 1, H = 1; const waits: { t: number; ok: () => void }[] = [], jobs: { t: number; ms: number; run: (k: number) => void; end?: () => void }[] = [];
  const wait = (ms: number) => new Promise<void>((ok) => { waits.push({ t: clock + ms / 1000, ok }); }), job = (ms: number, run: (k: number) => void, end?: () => void) => { if (opt.calm) { run(1); end?.(); } else jobs.push({ t: 0, ms, run, end }); }; let play = 0; const still = (me: number) => me === play && !dead;

  // ---- people
  const dolls: Doll[] = [], doll = (who: number, wears: string[], p: Vector3, yaw = 0, size = 1, toy: Toy = "guest"): Doll => { const d: Doll = { who, wears, p: p.clone(), yaw: yaw * rad, to: yaw * rad, size, grow: size, lift: 0, flat: 0, jump: 0, trip: [], aim: null, wave: 0, hold: "", seed: dolls.length * 1.7, toy, sit: 0 }; dolls.push(d); return d; };
  const anna = doll(0, ["bob", "apron", "collar"], HOME.at, HOME.yaw, 1.08, "anna"), cook = doll(1, ["chef", "apron"], P(4.12, 3.3, F0), 20, 1, "cook"), barista = doll(2, ["short", "apron"], P(1.56, 2.9, F0 + 0.3), 8, 1, "cook"), owner = doll(3, ["short", "collar"], P(-1.72, 3.4, F1), -52, 1, "owner"), rider = doll(4, ["helmet"], P(2.42, -1.2, 0), 40, 1, "rider"), singer = doll(6, ["bun"], P(3.05, 2.98, F2 + 0.23), -8, 1, "singer");
  const guests = SEATS.map(([p, yaw], i) => doll(4 + ((i * 5 + 1) % 8), [["short", "bun", "bob", "short"][i % 4], ...(i % 3 ? [] : ["collar"])], p, yaw, 0)); guests.forEach((g) => { g.grow = 0; });
  const seats = new Set([...guests, rider]); const face = (d: Doll, at: Vector3) => { d.to = Math.atan2(at.x - d.p.x, at.z - d.p.z); };
  /** Like a piece in a board game: small hops for a walk, one big one to another floor. */
  const go = (d: Doll, path: Vector3[], yaw?: number) => new Promise<void>((ok) => {
    let a = d.trip.length ? d.trip[d.trip.length - 1].b : d.p; if (opt.calm) { d.p.copy(path[path.length - 1]); if (yaw !== undefined) d.yaw = d.to = yaw * rad; return ok(); } d.done?.();
    for (const b of path) { const far = a.distanceTo(b), big = far > 2.6 || Math.abs(a.y - b.y) > 0.6, n = big ? 1 : Math.max(1, Math.round(far / 0.46)); for (let i = 0; i < n; i++) d.trip.push({ a: a.clone().lerp(b, i / n), b: a.clone().lerp(b, (i + 1) / n), t: 0, ms: big ? 430 + far * 42 : 165, high: big ? 0.7 + far * 0.13 : 0.12, bulge: Math.abs(a.y - b.y) > 0.6 ? 1.9 : 0 }); a = b; }
    d.done = () => { d.done = undefined; if (yaw !== undefined) d.to = yaw * rad; ok(); };
  });
  const cheer = (d: Doll) => { d.jump = 1; }, show = (d: Doll, v: boolean, wake = 0) => { setTimeout(() => { if (!dead) d.grow = v ? 1 : 0; }, opt.calm ? 0 : wake); };

  // ---- the small things
  const bitsOn: Bit[] = [], bit = (p: Vector3, pic: number, color: Color, size: number, life: number, v: [number, number, number], g = 0, vs = 0) => { if (bitsOn.length < 140) bitsOn.push({ p: p.clone(), v: new Vector3(...v), age: 0, life, pic, color, size, spin: vs ? Math.random() * 6 : 0, vs, g }); };
  const rand = (a: number) => (Math.random() - 0.5) * 2 * a, up = (d: Doll, h = 1.65) => d.p.clone().add(new Vector3(0, h, 0)), money = (p: Vector3) => bit(p, 0, WHITE, 0.42, 1.25, [rand(0.1), 0.95, 0.1]), love = (p: Vector3) => bit(p, 1, ROSE, 0.36, 1.2, [rand(0.2), 0.85, 0.1]), confetti = (p: Vector3, n = 34) => { for (let i = 0; i < n; i++) bit(p, 5, PARTY[i % 5], 0.1 + Math.random() * 0.07, 1.7 + Math.random() * 0.8, [rand(1.9), 2.2 + Math.random() * 2, rand(1.2) + 0.5], 4.4, rand(9)); };
  type Slip = { a: Vector3; t: number; ms: number; slot: number; age: number }; const slips: Slip[] = []; let slot = 0, kind = "coffee";
  const send = (from: Vector3, quiet = false) => { while (slips.length > 6) slips.shift(); const free = [0, 1, 2, 3, 4, 5, 6].find((i) => !slips.some((s) => s.slot === i)) ?? slot++ % 7; slips.push({ a: from.clone(), t: 0, ms: 760, slot: free, age: 0 }); if (!quiet) fx("whoosh", free); };
  const plates: { i: number; t: number; from: Vector3 }[] = [], bring = (i: number, from = P(3.6, 1.5, F0 + 1)) => { const k = plates.findIndex((q) => q.i === i); if (k >= 0) plates.splice(k, 1); plates.push({ i, t: 0, from }); };
  const talks: (Bubble & { p: Vector3; until: number })[] = [], tell = () => opt.bubbles(talks.map(({ id, text, pic }) => ({ id, text, pic }))); let ids = 1; const say = (p: Vector3, text: string, ms = 2400, pic?: string) => { if (talks.length > 2) talks.shift(); talks.push({ id: ids++, text, pic, p: p.clone(), until: clock + ms / 1000 }); tell(); };
  const bike = { x: 3.6, z: 1.5, to: 3.6, v: 0, size: 1, on: false, shake: 0 }, door = { a: 0, to: 0 }, cat = { p: P(1.42, -1.05, 0), jump: 0, yaw: -0.3, to: -0.3, size: 1 }, coins = { a: 0, b: 0, na: 0, nb: 0 };

  // ---- the lamps
  const lamp = GROUPS.map(() => 0), aim = GROUPS.map(() => 0), G = Object.fromEntries(GROUPS.map((g, i) => [g, i])) as Record<(typeof GROUPS)[number], number>; let focus: Spot | null = null, open = false, part = 0, dusk = 0;
  const rooms: Record<Spot, number> = { sign: 2, scooter: 2, door: 3, table: 3, menu: 3, till: 4, kitchen: 5, desk: 6, safe: 6, regulars: 7, roof: 8 };
  function lights() { const day = 1 - dusk; aim[G.sun] = open ? 0.62 * day * day : 0.1; aim[G.sky] = open ? mix(0.66, 0.4, dusk) : 0.5; for (let i = 2; i < 9; i++) aim[i] = !open ? 0 : focus && rooms[focus] !== i ? 0.55 : focus ? 1.22 : 1.06; if (!open) aim[2] = blank ? 0 : 0.5; }

  // ---- the camera
  const V = { ...ALL, at: ALL.at.clone() }, cv = { x: 0, y: 0, w: ALL.w, h: ALL.h, yaw: ALL.yaw, tilt: ALL.tilt }; let pinned = 0, drift = 1, turn = 0, turnTo = 0, lean = 0, leanTo = 0, inset = { top: 0, bottom: 0, right: 0 }, side = 0, fly = 1, from: View = { ...ALL, at: ALL.at.clone() }, goal: View = ALL, flyMs = 900;
  const clear = () => !!focus && ["table", "kitchen", "till", "menu"].includes(focus);
  const look = (s: Spot | null, ms = 900) => { focus = s; rider.grow = clear() ? 0 : 1; owner.grow = s === "safe" ? 0 : 1; if (talks.length) { talks.length = 0; tell(); } from = { at: V.at.clone(), w: V.w, h: V.h, yaw: V.yaw, tilt: V.tilt }; goal = s ? PLACE[s].view : ALL; fly = 0; flyMs = opt.calm ? 1 : ms; turnTo = leanTo = 0; lights(); };
  function shoot(dt: number) {
    if (fly < 1) { fly = Math.min(1, fly + (dt * 1000) / flyMs); const k = both(fly); V.at.lerpVectors(from.at, goal.at, k); V.w = mix(from.w, goal.w, k); V.h = mix(from.h, goal.h, k); V.yaw = mix(from.yaw, goal.yaw, k); V.tilt = mix(from.tilt, goal.tilt, k); }
    turn = mix(turn, turnTo, 1 - Math.exp(-9 * dt)); lean = mix(lean, leanTo, 1 - Math.exp(-9 * dt)); drift = mix(drift, pinned ? 0 : 1, 1 - Math.exp(-6 * dt)); if (drift < 0.002) drift = 0; const sway = opt.calm ? 0 : Math.sin(clock * 0.42) * 0.028 * drift, tan = Math.tan((cam.fov * rad) / 2), free = Math.max(0.35, 1 - (inset.top + inset.bottom) / H), a = W / H, wide = Math.max(0.4, 1 - inset.right / W), d = Math.max(V.h / 2 / tan / free, V.w / 2 / tan / a / wide), yaw = V.yaw + turn + sway, tilt = clamp(V.tilt + lean, 0.02, 0.6);
    cv.x = V.at.x; cv.y = V.at.y; const mid = V.at.clone(); mid.y += ((inset.top - inset.bottom) / H) * d * tan; side = mix(side, inset.right / W, 1 - Math.exp(-9 * dt)); mid.x += side * d * tan * a * Math.cos(yaw); mid.z -= side * d * tan * a * Math.sin(yaw); cam.position.set(mid.x + d * Math.sin(yaw) * Math.cos(tilt), mid.y + d * Math.sin(tilt), mid.z + d * Math.cos(yaw) * Math.cos(tilt)); cam.lookAt(mid); cam.near = Math.max(1, d - 24); cam.far = d + 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  // ---- one picture
  const M = new Matrix4(), A = new Matrix4(), q = new Quaternion(), s3 = new Vector3(), L = new Color(), Y = new Vector3(0, 1, 0), v1 = new Vector3(), v2 = new Vector3(), DOWN = new Vector3(0, -1, 0), Q2 = new Quaternion(), one = new Vector3(1, 1, 1), I = new Matrix4();
  const stand = (p: Vector3, yaw: number, x = 1, y = 1, z = x) => M.compose(p, q.setFromAxisAngle(Y, yaw), s3.set(x, y, z));
  function person(d: Doll, dt: number) {
    d.size = opt.calm ? d.grow * (d === anna ? 1.08 : 1) : mix(d.size, d.grow * (d === anna ? 1.08 : 1), 1 - Math.exp(-11 * dt)); const hop = d.trip[0]; let lift = 0;
    if (hop) { hop.t += dt * 1000; const k = clamp(hop.t / hop.ms), e = hop.bulge ? both(k) : k; d.p.lerpVectors(hop.a, hop.b, e); lift = Math.sin(k * Math.PI) * hop.high; d.p.z += Math.sin(k * Math.PI) * hop.bulge; if (hop.a.distanceToSquared(hop.b) > 0.0004) d.to = Math.atan2(hop.b.x - hop.a.x, hop.b.z - hop.a.z); if (k === 1) { d.p.copy(hop.b); d.trip.shift(); d.flat = Math.min(0.24, 0.05 + hop.high * 0.16); if (!d.trip.length) d.done?.(); } }
    if (d.size < 0.02) return; if (d.jump > 0) { d.jump = Math.max(0, d.jump - dt * 2.1); lift += Math.abs(Math.sin((1 - d.jump) * Math.PI * 2)) * 0.34 * d.jump; } d.flat = mix(d.flat, 0, 1 - Math.exp(-14 * dt));
    let turnBy = (d.to - d.yaw) % (Math.PI * 2); if (turnBy > Math.PI) turnBy -= Math.PI * 2; if (turnBy < -Math.PI) turnBy += Math.PI * 2; d.yaw += turnBy * (1 - Math.exp(-13 * dt)); const breath = opt.calm ? 0 : Math.sin(clock * 2.1 + d.seed) * 0.012, nod = opt.calm ? 0 : Math.sin(clock * 1.3 + d.seed * 2) * 0.03;
    const y0 = d.p.y; d.p.y += lift; const body = stand(d.p, d.yaw + nod, d.size * (1 + d.flat * 0.5), d.size * (1 - d.flat + breath)).clone(); d.p.y = y0; K.at(d.p, L); const l = L.clone(); d.sit = mix(d.sit, y0 % 1 > 0.4 && !hop && seats.has(d) ? 1 : 0, opt.calm ? 1 : 1 - Math.exp(-14 * dt)); K.draw("legs", A.compose(v1.set(0, 0, 0), Q2.identity(), s3.set(1, 1 - 0.62 * d.sit, 1)).premultiply(body), l, d.who); body.multiply(A.makeTranslation(0, -0.262 * d.sit, 0)); for (const n of ["top", "head", ...d.wears]) K.draw(n, body, l, d.who);
    K.shade.put(v1.set(d.p.x, y0 + 0.012, d.p.z), 0.85 * d.size * (1 - Math.min(0.5, lift * 0.4)), 7, WHITE, 0.62 * (1 - Math.min(0.7, lift * 0.6)));
    for (const side of [-1, 1]) { // the arm on the side of what she points at goes up
      v1.set(side * 0.2, 0.83, 0.01); let raise = false; if (d.aim) { v2.copy(d.aim).applyMatrix4(I.copy(body).invert()); raise = Math.sign(v2.x || 1) === side; if (raise) v2.sub(v1).normalize(); } if (d.wave > 0 && side === 1) { raise = true; v2.set(0.42 + Math.sin(clock * 13) * 0.26, 1, 0.12).normalize(); }
      if (d.hold) { raise = true; v2.set(-side * 0.32, -0.25, 1).normalize(); } if (raise) Q2.setFromUnitVectors(DOWN, v2); else Q2.setFromAxisAngle(v2.set(0, 0, 1), side * 0.2 + (hop ? Math.sin(clock * 16) * 0.3 : 0)); K.draw("arm", A.compose(v1, Q2, one).premultiply(body), l, d.who);
    }
    if (d.hold) { const k = d.hold === "phone" ? 0.86 : 1; K.draw(d.hold, A.compose(v1.set(0, d.hold === "phone" ? 0.68 : 0.58, 0.37), Q2.setFromAxisAngle(v2.set(1, 0, 0), d.hold === "phone" ? -0.5 : 0), s3.set(k, k, k)).premultiply(body), l, 0); if (d.hold === "phone") K.halo.put(v1.set(0, 0.8, 0.42).applyMatrix4(body), 0.55, 6, WHITE, 0.3); }
    d.wave = Math.max(0, d.wave - dt);
  }
  function tick(t: number) {
    raf = 0; if (dead || !seen) return; const ms = last ? t - last : 16; last = t; const dt = Math.min(ms, 110) / 1000; clock += dt;
    if (ms < 300 && ++count > 14) { slow = slow * 0.93 + ms * 0.07; if (slow > 42 && count > 50 && dpr > 1.2) { dpr = Math.max(1.15, dpr - 0.35); count = 0; slow = 16; size(); } }
    for (let i = waits.length; i--; ) if (clock >= waits[i].t) waits.splice(i, 1)[0].ok(); for (const j of [...jobs]) { j.t += dt * 1000; const k = clamp(j.t / j.ms); if (k === 1) jobs.splice(jobs.indexOf(j), 1); j.run(k); if (k === 1) j.end?.(); }
    const k = 1 - Math.exp(-(opt.calm ? 99 : 7) * dt); lamp.forEach((v, i) => { lamp[i] = K.lamp[i] = mix(v, aim[i], k); }); pop = Math.max(0, pop - dt * 3.2);
    const bright = open ? 1.15 : blank ? 0.16 : 0.95; sign.mat.color.set("#ffe9cf").multiplyScalar((bright + pop * 0.5) * (blank ? 1 : 1)); sign.mat.opacity = blank ? 0.55 : 1; if (!blank) for (let i = 0; i <= 8; i++) K.halo.put(v1.set((i / 8 - 0.5) * long * 10.2, 3.485, 0.5), 1.7, 6, GOLD, (open ? 0.13 : 0.09) + pop * 0.05); screen.mat.color.setScalar(clamp(lamp[G.office] * 1.02, 0.03, 1));
    shoot(dt); for (const d of dolls) person(d, dt);
    // slips, dishes, coins
    slips.forEach((s, n) => { s.t = Math.min(1, s.t + (dt * 1000) / s.ms); s.age += dt; const e = both(s.t), to = RAIL(s.slot), p = v2.lerpVectors(s.a, to, e); p.y += Math.sin(s.t * Math.PI) * 1.15; p.z += Math.sin(s.t * Math.PI) * 1.3; K.at(p, L); const w = opt.calm ? 0 : Math.sin(clock * 2 + n) * 0.05 * s.t; K.draw("slip", A.compose(p, Q2.setFromAxisAngle(v1.set(0.4, 1, 0.3).normalize(), (1 - e) * 7 + w), s3.setScalar(mix(1.7, 0.84, e))), L.addScalar(0.14)); });
    for (const d of plates) { d.t = Math.min(1, d.t + dt * 1.7); const e = both(d.t), p = v2.lerpVectors(d.from, DISH[d.i], e); p.y += Math.sin(d.t * Math.PI) * 0.7; p.z += Math.sin(d.t * Math.PI) * 0.8; K.at(p, L); K.draw(kind, stand(p, d.i, 1, 1), L); if (d.t === 1 && !opt.calm && Math.random() < dt * 0.7) bit(p.clone().add(new Vector3(0, 0.25, 0)), 4, WHITE, 0.22, 1.5, [rand(0.05), 0.3, 0]); }
    if (!opt.calm && open && Math.random() < dt * 1.6) bit(P(1.72 + rand(0.4), 4.2, F0 + 1.62), 4, WHITE, 0.3, 1.6, [rand(0.08), 0.4, 0]); if (!opt.calm && open && Math.random() < dt * 1.4) bit(P(4.48, 4.3, F0 + 1.3), 4, WHITE, 0.34, 1.4, [rand(0.08), 0.5, 0]);
    coins.na = mix(coins.na, coins.a, 1 - Math.exp(-7 * dt)); coins.nb = mix(coins.nb, coins.b, 1 - Math.exp(-7 * dt)); K.at(PLACE.safe.anna, L); L.multiplyScalar(1.15); const pile = (n: number, at: [number, number][]) => { for (let i = 0; i < Math.min(n, at.length * 34); i++) { const c = Math.floor(i / 34), h = i % 34, r = clamp(n - i); K.draw("coin", stand(P(at[c][0] + Math.sin(i * 7) * 0.008, at[c][1], F1 + 0.88 + h * 0.041 + (1 - r) * 0.5), i * 1.3, r, r), L); } }; if (coins.na > 0.02) pile(coins.na, APPS); if (coins.nb > 0.02) pile(coins.nb, [US]);
    // the scooter, the door and the cat
    if (bike.on) { bike.v = Math.min(5.4, bike.v + dt * 4.2); bike.x += bike.v * dt; bike.size = mix(bike.size, bike.x > 5.7 ? 0 : 1, 1 - Math.exp(-10 * dt)); if (bike.x > 9) { bike.on = false; bike.v = 0; bike.x = -7.2; } } else { const far = bike.to - bike.x; bike.x += clamp(far * 2.4, -4.6, 4.6) * dt; bike.size = mix(bike.size, bike.x < -5.9 || clear() ? 0 : 1, 1 - Math.exp(-9 * dt)); } cat.size = mix(cat.size, clear() ? 0 : 1, 1 - Math.exp(-9 * dt));
    bike.shake = Math.max(0, bike.shake - dt); if (bike.size > 0.02) { const p = v2.set(bike.x, 0.002 + (opt.calm ? 0 : Math.abs(Math.sin(clock * 21)) * 0.018 * clamp(bike.v + bike.shake * 4)), bike.z); K.at(p, L); K.draw("scooter", stand(p, 0, bike.size, bike.size), L); K.shade.put(v1.set(bike.x, 0.015, bike.z), 1.9 * bike.size, 7, WHITE, 0.5); if (lamp[G.street] > 0.2) K.halo.put(v1.set(bike.x + 0.72, 0.95, bike.z + 0.05), 1.1 * bike.size, 6, GOLD, 0.34); }
    door.a = mix(door.a, door.to, 1 - Math.exp(-8 * dt)); K.at(v1.set(-4.2, 1, -0.4), L); K.draw("leaf", stand(P(-4.855, 0.03, 0.2), door.a, 1, 1), L);
    cat.jump = Math.max(0, cat.jump - dt * 2.2); cat.yaw = mix(cat.yaw, cat.to, 1 - Math.exp(-9 * dt)); const cy = Math.abs(Math.sin((1 - cat.jump) * Math.PI)) * 0.42 * (cat.jump > 0 ? 1 : 0); K.at(cat.p, L); if (cat.size > 0.02) { K.draw("cat", stand(v2.set(cat.p.x, cy, cat.p.z), cat.yaw, 1.15 * cat.size, 1.15 * cat.size * (1 + (opt.calm ? 0 : Math.sin(clock * 2.4) * 0.02))), L); K.shade.put(v1.set(cat.p.x, 0.014, cat.p.z), 0.62 * cat.size, 7, WHITE, 0.55); }
    for (let i = bitsOn.length; i--; ) { const b = bitsOn[i]; b.age += dt; if (b.age > b.life) { bitsOn.splice(i, 1); continue; } b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); b.spin += b.vs * dt; const f = b.age / b.life; K.bits.put(b.p, b.size * (b.pic === 4 ? 0.6 + f * 1.4 : Math.min(1, f * 7)), b.pic, b.color, (b.pic === 4 ? 0.42 : 1) * Math.min(1, (1 - f) * 3.2), b.spin); }
    K.shade.put(v1.set(0, -0.86, -1.2), 17, 7, WHITE, 0.5); K.show(1 - Math.exp(-(opt.calm ? 99 : 8) * dt)); gl.render(scene, cam);
    if (talks.length && clock >= talks[0].until) { talks.shift(); tell(); } place(); if (seen && !dead) raf = requestAnimationFrame(tick);
  }

  // ---- pins and bubbles are ordinary buttons and boxes that follow the scene
  const follow = new Map<HTMLElement, Vector3 | (() => Vector3 | undefined)>();
  function place() { for (const [el, at] of follow) { const p = typeof at === "function" ? at() : at; if (!p) { el.style.visibility = "hidden"; continue; } v1.copy(p).project(cam); const x = ((v1.x + 1) / 2) * W, y = ((1 - v1.y) / 2) * H, half = el.offsetWidth / 2, low = el.offsetHeight + (el.tagName === "P" ? 58 : 4); el.style.visibility = v1.z < 1 ? "visible" : "hidden"; el.style.transform = `translate3d(${clamp(x, half + 4, W - half - 4).toFixed(1)}px, ${Math.max(y, low).toFixed(1)}px, 0) translate(-50%, -100%)`; } }
  function size() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; cam.aspect = W / H; gl.setPixelRatio(Math.min(dpr, devicePixelRatio || 1, Math.max(1, Math.sqrt(2.4e6 / (W * H))))); gl.setSize(W, H, false); }
  const wake = () => { if (!raf && seen && !dead) { last = 0; raf = requestAnimationFrame(tick); } };

  // ---- fingers: a drag turns the cafe a little, a tap opens a place or teases someone
  let held: { x: number; y: number; id: number; moved: boolean; a: number; b: number } | null = null; const ray = { o: new Vector3(), d: new Vector3() };
  function hit(e: PointerEvent): Spot | { d: Doll } | "cat" | null {
    const r = canvas.getBoundingClientRect(); ray.o.copy(cam.position); ray.d.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, 0.5).unproject(cam).sub(ray.o).normalize(); let best: { t: number; d: Doll } | null = null;
    const ball = (c: Vector3, R: number) => { const m = v1.copy(c).sub(ray.o), b = m.dot(ray.d), D = m.lengthSq() - b * b; return D < R * R ? b : -1; }; if (ball(v2.copy(cat.p).add(new Vector3(0, 0.3, 0)), 0.34) > 0) return "cat";
    for (const d of dolls) { if (d.size < 0.5) continue; const t = Math.max(ball(v2.copy(d.p).add(new Vector3(0, 1.1, 0)), 0.34), ball(v2.copy(d.p).add(new Vector3(0, 0.5, 0)), 0.32)); if (t > 0 && (!best || t < best.t)) best = { t, d }; }
    let spot: Spot | null = null, small = 1e9, near = 1e9; for (const s of SPOTS) { const [x0, x1, y0, y1, z0, z1] = PLACE[s].box, lo = [x0, y0, -z1], hi = [x1, y1, -z0], o = [ray.o.x, ray.o.y, ray.o.z], d = [ray.d.x, ray.d.y, ray.d.z]; let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { const u = (lo[i] - o[i]) / d[i], w = (hi[i] - o[i]) / d[i]; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a < b) { const vol = (x1 - x0) * (y1 - y0) * (z1 - z0); if (vol < small) { small = vol; spot = s; near = a; } } }
    return best && (best.t < near + 6 || !spot) ? { d: best.d } : spot;
  }
  const down = (e: PointerEvent) => { if (!e.button) held = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, a: turnTo, b: leanTo }; };
  const move = (e: PointerEvent) => { if (held?.id !== e.pointerId) { if (e.pointerType === "mouse" && !held) canvas.style.cursor = hit(e) ? "pointer" : "grab"; return; } const dx = e.clientX - held.x, dy = e.clientY - held.y; if (!held.moved && Math.hypot(dx, dy) > 7) { held.moved = true; canvas.setPointerCapture(e.pointerId); } if (held.moved && !opt.calm) { const lim = 0.44; turnTo = clamp(held.a - dx * 0.0042, -lim - V.yaw * 0.6, lim - V.yaw * 0.6); leanTo = clamp(held.b + dy * 0.0022, -0.08, 0.26); } };
  const end = (e: PointerEvent) => { const h = held; held = null; if (!h || h.id !== e.pointerId || h.moved || e.type !== "pointerup") return; const x = hit(e); if (!x) return; navigator.vibrate?.(8); if (x === "cat") { cat.jump = 1; cat.to = cat.to > 0 ? -0.4 : 0.5; love(cat.p.clone().add(new Vector3(0, 0.8, 0))); fx("note", 6); opt.tap("cat"); face(anna, cat.p); } else if (typeof x === "string") opt.tap(x); else { cheer(x.d); fx("note", Math.round(x.d.seed) % 7); if (x.d.toy === "singer") for (let i = 0; i < 3; i++) bit(up(x.d, 1.5 + i * 0.15), 3, GOLD, 0.34, 1.4, [rand(0.6), 0.8, 0.2]); else if (x.d.toy !== "anna") love(up(x.d)); if (x.d !== anna) face(anna, x.d.p); opt.tap(x.d.toy); } };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  const o = new ResizeObserver(() => { size(); wake(); }); o.observe(canvas); const lost = (e: Event) => { e.preventDefault(); opt.failed(); }; canvas.addEventListener("webglcontextlost", lost);

  // ---- the evening, one scene for each of her lines
  type Night = { where: string; what: string; total: string; pic?: string }; let orders: Night[] = []; const order = (i: number): Night => orders[i % Math.max(1, orders.length)] ?? { where: "Table 4", what: "Two coffees", total: "₹380" };
  const clockTo = (to: number, ms: number) => { const a = part; job(ms, (k) => { part = mix(a, to, k); opt.clock(part); report(part); }); };
  const seat = (n: number) => guests.forEach((g, i) => { g.grow = i < n ? 1 : 0; });
  const acts: Record<Act, (me: number) => Promise<void>> = {
    async open() { open = true; dusk = 0.15; lights(); const all = [...aim]; for (let i = 3; i < 9; i++) aim[i] = 0; aim[2] = 0; anna.wave = 2.4; for (const g of ["street", "dining", "till", "kitchen", "office", "lounge", "terrace"] as const) { await wait(210); fx("tap"); aim[G[g]] = all[G[g]]; } await wait(300); door.to = 1.8; },
    async order(me) {
      look("table", 1100); void go(anna, [PLACE.table.anna], 40); guests[0].p.copy(P(-6.2, -1.2, 0)); guests[1].p.copy(P(-6.9, -1.35, 0)); show(guests[0], true); show(guests[1], true, 180); door.to = 1.8; const way = [P(-4.2, -1.1, 0), P(-4.2, 0.55, F0)]; await Promise.all([go(guests[0], [...way, P(-2.4, 0.75, F0), SEATS[0][0]], SEATS[0][1]), wait(160).then(() => go(guests[1], [...way, P(-0.6, 0.6, F0), SEATS[1][0]], SEATS[1][1]))]); if (!still(me)) return; door.to = 0;
      anna.aim = P(-1.05, 1.25, 1.2); guests[0].hold = guests[1].hold = "phone"; fx("sweep", 1); await wait(650); const x = order(0); say(P(-1.05, 1.25, 2.05), `${x.what}. ${x.total}`, 2600, x.pic); await wait(900); guests[0].hold = guests[1].hold = ""; cheer(guests[0]); },
    async serve(me) { anna.aim = null; send(P(-1.05, 1.1, 1.5)); await wait(260); look("kitchen", 1000); void go(anna, [P(0.6, 0.5, F0), PLACE.kitchen.anna], 60); await wait(620); if (!still(me)) return; fx("bell"); anna.aim = RAIL(1); cheer(cook); face(cook, P(3.6, 1.2, 1)); await wait(900); send(P(1.9, 1.5, 1.6)); await wait(700); face(cook, P(4.1, 5, 1)); await wait(800); fx("sparkle"); bring(0); bring(1); money(P(-1.05, 1.25, 1.9)); clockTo(0.22, 1200); anna.aim = null; await wait(500); },
    async ride(me) {
      look("scooter", 1000); void go(anna, [PLACE.scooter.anna], 60); await wait(500); const x = [...orders].sort((a, b) => +(b.where === "Home delivery") - +(a.where === "Home delivery") || +b.total.replace(/\D/g, "") - +a.total.replace(/\D/g, ""))[0] ?? order(3); say(P(3.6, -1.5, 1.75), `Home delivery. ${x.total}`, 2300); fx("note", 4); await wait(800); if (!still(me)) return; anna.aim = P(3.6, -1.5, 1); await go(rider, [P(3.36, -1.5, 0.46)], 90); fx("whoosh", 2); bike.shake = 0.5; await wait(320); if (!still(me)) return; bike.on = true; bike.v = 0.4; anna.aim = null; anna.wave = 1.5; money(P(3.6, -1.5, 1.8)); clockTo(0.34, 900); await wait(1150); },
    async rush(me) {
      look(null, 1200); void go(anna, [HOME.at], HOME.yaw); dusk = 0.7; lights(); clockTo(0.86, 5200); bike.to = 3.6; bike.v = 0; for (let i = 2; i < guests.length; i++) { if (!still(me)) return; guests[i].p.copy(SEATS[i][0]); guests[i].grow = 1; fx("note", i); send(DISH[i].clone().add(new Vector3(0, 0.5, 0)), true); if (i > 3) bring(i - 2, i > 8 ? P(3.6, 1.5, F0 + 1) : undefined); money(up(guests[i], 1.7)); if (i % 4 === 0) { const x = order(i); say(up(guests[i], 1.85), `${x.where}. ${x.total}`, 1500, x.pic); } if (i % 3 === 0) cheer(cook); if (i % 3 === 1) cheer(barista); await wait(430); }
      await wait(500); },
    async party() { look("roof", 1200); dusk = 0.95; lights(); void go(anna, [PLACE.roof.anna], -40); await wait(1000); anna.aim = P(-2.95, 2.35, F2 + 1.2); confetti(P(-2.95, 2.35, F2 + 1.5), 44); fx("sparkle"); for (const i of [7, 8, 11]) cheer(guests[i]); await wait(900); for (let i = 0; i < 4; i++) { bit(P(3.05 + rand(0.4), 2.9, F2 + 1.9), 3, GOLD, 0.36, 1.6, [rand(0.4), 0.8, 0.2]); fx("note", i * 2); await wait(260); } cheer(singer); anna.aim = null; clockTo(0.95, 600); },
    async close() { look(null, 1300); void go(anna, [HOME.at], HOME.yaw); dusk = 1; lights(); await wait(700); clockTo(1, 900); fx("print"); await wait(1100); anna.wave = 1.4; cheer(anna); cheer(owner); for (let i = 0; i < 3; i++) money(up(owner, 1.6 + i * 0.1)); },
  };
  let idle = 0; const breathe = async () => { const me = ++idle; for (;;) { await wait(1900 + Math.random() * 1500); if (me !== idle || dead) return; const on = guests.filter((g) => g.grow > 0), g = on[Math.floor(Math.random() * on.length)], n = Math.random(); if (!g) continue; const i = guests.indexOf(g); if (n < 0.34) { send(DISH[i].clone().add(new Vector3(0, 0.5, 0)), true); cheer(cook); } else if (n < 0.6) { bring(i); money(up(g)); } else if (n < 0.75) cheer(g); else if (n < 0.88) bit(P(3.05, 2.8, F2 + 1.9), 3, GOLD, 0.32, 1.5, [rand(0.4), 0.8, 0.2]); else { cat.jump = 1; cat.to = rand(1); } } };
  write(""); report(0, true); size(); lights(); lamp.splice(0, 9, ...aim); if (!opt.calm) { gl.compile(scene, cam); }
  return {
    name: write,
    wear(c: Dress, at1 = false) { main = c.main; K.wear(c, at1); report(part, true); }, kind(k: string) { kind = k; for (const d of plates) d.t = 0; fx("sparkle"); },
    look, lights(on: boolean, late = 1) { open = on; dusk = late; lights(); },
    /** Plays one scene of the evening. */
    async act(a: Act) { const me = play; idle++; await acts[a](me); },
    /** The cafe as it is while they look around: full, and going about its evening. */
    settle(n = guests.length) { play++; idle++; for (const w of waits.splice(0)) w.ok(); jobs.length = 0; for (const d of dolls) { d.trip.length = 0; d.done?.(); d.hold = ""; d.aim = null; } open = true; dusk = 1; part = 1; opt.clock(1); report(1); guests.forEach((g, i) => { g.p.copy(SEATS[i][0]); g.to = g.yaw = SEATS[i][1] * rad; }); seat(clamp(n, 3, guests.length)); rider.p.copy(P(2.42, -1.2, 0)); rider.to = 0.7; bike.on = false; bike.to = 3.6; if (Math.abs(bike.x - 3.6) > 0.1 && !opt.calm) bike.x = -7.2; door.to = 0; cook.p.copy(P(4.12, 3.3, F0)); cook.to = 0.4; for (let i = 0; i < Math.min(n, 9); i++) if (!plates.some((q) => q.i === i)) bring(i); if (!slips.length) for (let i = 0; i < 4; i++) { send(RAIL(i), true); slips[i].t = 1; } talks.length = 0; tell(); lights(); if (!opt.calm) void breathe(); },
    anna: { go: (s: Spot | null) => { anna.aim = null; const t = s ? PLACE[s] : { anna: HOME.at, yaw: HOME.yaw, pin: null }; return go(anna, [t.anna], t.yaw).then(() => { if (s) { anna.aim = PLACE[s].pin.clone().add(new Vector3(0, -0.35, 0)); setTimeout(() => { anna.aim = null; }, 2600); } }); }, wave: () => { anna.wave = 1.8; anna.to = HOME.yaw * rad; }, cheer: () => cheer(anna) },
    orders(list: Night[], sum: number) { orders = list; total = sum; report(part, true); }, coins(a: number, b: number) { coins.a = Math.min(a, 136); coins.b = b; },
    /** Keeps a label on top of a stack of coins. */
    stack(el: HTMLElement, us: boolean) { const [x, y] = us ? US : APPS[0]; follow.set(el, () => { const n = us ? coins.nb : Math.min(34, coins.na); return n > 0.4 ? P(x, y, F1 + 0.96 + n * 0.041) : undefined; }); return () => { follow.delete(el); }; },
    party: () => { confetti(P(-2.95, 2.35, F2 + 1.5), 40); fx("sparkle"); }, /** Keeps part of the picture free for what lies on top of it. */
    room(top: number, bottom: number, right = 0) { inset = { top, bottom, right }; },
    /** While there are pins the cafe stands still, because moving buttons are hard to tap. */
    pin(el: HTMLElement, s: Spot) { follow.set(el, PLACE[s].pin); pinned++; return () => { follow.delete(el); pinned--; }; }, bubble(el: HTMLElement, id: number) { follow.set(el, () => talks.find((t) => t.id === id)?.p); return () => { follow.delete(el); }; },
    wake(v: boolean) { seen = v; if (v) wake(); else { cancelAnimationFrame(raf); raf = 0; } },
    free() { dead = true; cancelAnimationFrame(raf); o.disconnect(); canvas.removeEventListener("webglcontextlost", lost); K.free(); sign.t.dispose(); screen.t.dispose(); gl.dispose(); }, info: () => ({ calls: gl.info.render.calls, tris: gl.info.render.triangles, slow, dpr }),
  };
}
export type Mini = Awaited<ReturnType<typeof mountMini>>;
