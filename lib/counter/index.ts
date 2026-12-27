import { BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer, BackSide, DoubleSide, type Material } from "three";
import { appScreen, bill, giftCard, GREEN, HOT, INK, kitchen, loadPictures, PAINTS, passCard, stampCard, tableCard } from "./draw";
import * as make from "./things";

export type Act = "app" | "kitchen" | "gift" | "bill" | "scan";
type Name = Act | "bag" | "cup" | "cup2" | "donut";
type Spot = [x: number, z: number, turn: number, size: number];
type Thing = { name: Name; o: Group; hit: Mesh; spot: Spot; y: number; vy: number; up: number; r: number; vr: number; to: number };
type Tween = { t: number; wait: number; ms: number; run: (k: number) => void; end?: () => void };
export type Options = { link: string; calm: boolean; still?: boolean; picked: (a: Act | null, colour: string) => void; failed: () => void };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, k: number) => a + (b - a) * k, out = (k: number) => 1 - (1 - k) ** 3, both = (k: number) => k * k * (3 - 2 * k);
/** Where things stand. The camera keeps a box of w by h in view, so the still picture and the live scene line up. */
const ROOMS = {
  wide: { eye: [0, 3.3, 12.1], look: [0, 1.46, 0], w: 10.9, h: 4.25, spots: { bag: [0.2, -2.6, 0, 1.2], kitchen: [-3.15, -1.2, 0.3, 1], scan: [2.95, -1.3, -0.26, 0.95], app: [-1.15, 0.5, 0.2, 0.78], bill: [1.2, 0.95, -0.2, 0.66], gift: [4.4, 0.25, -0.4, 0.7], cup: [-4.45, 0.75, -0.2, 0.72], cup2: [-2.4, 1.05, 0.5, 0.66], donut: [-0.05, 2.1, 0, 0.42] } },
  tall: { eye: [0, 5.2, 16.6], look: [0, 1.3, 0], w: 4.8, h: 5.2, spots: { bag: [0.44, -3.4, 0, 1.24], kitchen: [-1.22, -0.9, 0.22, 0.72], scan: [1.42, -1.9, -0.22, 0.86], app: [-0.5, 0.95, 0.14, 0.68], bill: [0.92, 1, -0.25, 0.54], gift: [1.42, 2.45, -0.4, 0.54], cup: [-1.62, 1.35, 0.1, 0.66], cup2: [-1.2, 2.45, 0.4, 0.56], donut: [0.4, 3.1, 0, 0.36] } },
} satisfies Record<string, { eye: number[]; look: number[]; w: number; h: number; spots: Record<Name, Spot> }>;
const SIZE: Record<Name, [number, number, number]> = { bag: [1.8, 2.7, 0.9], kitchen: [3.6, 2.5, 0.9], scan: [2.1, 2.6, 0.7], app: [1.6, 3.15, 0.7], bill: [1.95, 1.9, 1.55], gift: [1.8, 1.9, 1.8], cup: [1.25, 1.75, 1.25], cup2: [1.25, 1.75, 1.25], donut: [2, 0.8, 2] };
const ACTS: Act[] = ["app", "kitchen", "gift", "bill", "scan"], isAct = (n: Name): n is Act => (ACTS as string[]).includes(n);

/** The live counter at the top of the homepage. It draws only while something moves and it is on screen. */
export async function mountCounter(host: HTMLElement, canvas: HTMLCanvasElement, opt: Options) {
  await loadPictures(); make.forget();
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.still });
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(25, 1, 0.5, 60), root = new Group(); scene.add(root);
  await breathe(); scene.environment = studio(gl); await breathe(); scene.environmentIntensity = 0.84;
  const key = new DirectionalLight("#fffaf4", 1.35); key.position.set(-5, 8.5, 6); key.castShadow = true; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 }); key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; scene.add(key);
  const floor = new Mesh(new PlaneGeometry(40, 30), new ShadowMaterial({ color: "#2b2a1f", opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);

  // ---- things on the counter
  const app = make.sheet(554, 1194), kds = make.sheet(1004, 656), print = make.sheet(520, 785, bill), printer = make.printer(), roll = make.paper(print), slip = make.slip(); await breathe(); const box = make.gift(); await breathe();
  app.paint((g) => appScreen(g, 0)); kds.paint((g) => kitchen(g, 1, 1)); printer.add(roll); roll.position.set(0, 1.02, 0.36); roll.feed(1.62); slip.visible = false; root.add(slip);
  const lean = (o: Group, y: number, back: number) => { const G = new Group(); o.position.y = y; o.rotation.x = back; G.add(o); return G; }, flat = make.donut(); flat.rotation.x = -Math.PI / 2; flat.position.y = 0.33; const ring = new Group(); ring.add(flat);
  const makers: [Name, () => Group][] = [["bag", make.bag], ["kitchen", () => lean(make.tablet(kds), 1.3, -0.18)], ["scan", () => make.stand(make.sheet(512, 688, (g) => tableCard(g, opt.link)))], ["app", () => lean(make.phone(app), 1.55, -0.1)], ["bill", () => printer], ["gift", () => box], ["cup", () => make.cup(HOT, INK)], ["cup2", () => make.cup(GREEN, "#fdfaf4")], ["donut", () => ring]];
  const parts = {} as Record<Name, Group>; for (const [n, f] of makers) { parts[n] = f(); await breathe(); }
  const soft = shade(), unseen = new MeshBasicMaterial();
  const things = (Object.keys(parts) as Name[]).map((name): Thing => {
    const o = new Group(), [w, h, d] = SIZE[name], hit = new Mesh(new BoxGeometry(w, h, d), unseen); hit.position.y = h / 2; hit.visible = false; hit.userData.name = name;
    const under = new Mesh(new PlaneGeometry(w * 1.45, d * 1.7), new MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.position.y = 0.006; root.add(under); o.userData.under = under;
    o.add(parts[name], hit); root.add(o); return { name, o, hit, spot: [0, 0, 0, 1], y: 0, vy: 0, up: 0, r: 0, vr: 0, to: 0 };
  });
  const get = (n: Name) => things.find((t) => t.name === n)!;
  const cards = [make.flatCard(stampCard, "#fff6ea"), make.flatCard(passCard, "#1f5a45"), make.flatCard(giftCard, "#d2400d")]; await breathe(); cards.forEach((c) => { c.visible = false; root.add(c); });
  const N = 9, beans = new InstancedMesh(make.beanShape(), make.matte("#4a2716", { roughness: 0.42 }), N), dummy = new Object3D(), hop = Array.from({ length: N }, () => ({ y: 0, v: 0, r: 0 })); beans.castShadow = true; beans.frustumCulled = false; root.add(beans);

  // ---- state
  let room: (typeof ROOMS)["wide" | "tall"] = ROOMS.wide, paint = 0, orders = 1, open = 0, raf = 0, last = 0, seen = true, dead = false, scroll = 0, focus: Act | null = null, slow = 0, count = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  let held: { t: Thing | null; x: number; y: number; from: number; moved: boolean; id: number } | null = null, over: Thing | null = null;
  const eye = { x: 0, y: 0, tx: 0, ty: 0, f: 0, tf: 0, orbit: 0, to: 0 }, spotAt = new Vector3(), aim = new Vector3(), pos = new Vector3(), look = new Vector3(), tweens: Tween[] = [];
  const tween = (ms: number, run: Tween["run"], wait = 0, end?: () => void) => { if (opt.calm) { run(1); end?.(); return; } tweens.push({ t: 0, wait, ms, run, end }); wake(); };
  const jump = (t: Thing, v = 3.2, turn = 0) => { if (opt.calm) return; t.vy += v; t.to += turn; hop.forEach((h, i) => { h.v += v * (0.35 + 0.3 * ((i * 7) % 5) / 4); }); wake(); };

  // ---- what each thing does
  const doing: Record<Act, () => void> = {
    app() { const from = paint; paint = (paint + 1) % PAINTS.length; const to = paint; jump(get("app"), 2.6, Math.PI * 2); tween(520, (k) => app.paint((g) => { appScreen(g, from); g.save(); g.beginPath(); g.arc(277, 520, both(k) * 1000, 0, 7); g.clip(); appScreen(g, to); g.restore(); }), 160); },
    kitchen() { orders += 1; const n = orders, a = get("app"), b = get("kitchen"), s = b.spot[3]; jump(a, 1.6); slip.visible = !opt.calm;
      tween(680, (k) => { const e = both(k), h = Math.sin(k * Math.PI); slip.position.set(mix(a.spot[0], b.spot[0] - 0.95 * s, e), mix(1.6 * a.spot[3], 1.5 * s, e) + h * 0.9, mix(a.spot[1] + 0.4, b.spot[1] + 0.5, e) + h * 0.9); slip.rotation.set(-0.3 * h, mix(0.4, 0.3, e) - Math.sin(k * 6.3) * 0.5, -0.35 * h); slip.scale.setScalar(mix(0.35, 1.05, out(clamp(k * 3))) * s * 1.2); }, 0, () => { slip.visible = false; jump(b, 1.3); tween(560, (k) => kds.paint((g) => kitchen(g, k, n))); }); },
    gift() { const to = open ? 0 : 1; jump(get("gift"), 2.4); tween(to ? 1150 : 700, (k) => { open = to ? k : 1 - k; unwrap(open); }, 90, () => { open = to; unwrap(to); }); },
    bill() { const go = () => { jump(get("bill"), 1.2); tween(1100, (k) => { const s = Math.floor(k * 14) / 14; roll.feed(mix(0.05, 1.62, k < 1 ? s : 1)); get("bill").r += k < 1 ? Math.sin(k * 90) * 0.004 : 0; }); }; if (opt.calm) return roll.feed(1.62); tween(260, (k) => { roll.position.set(0, 1.02 + k * k * 2.4, 0.36 + k * 0.5); roll.rotation.z = k * 0.5; roll.scale.setScalar(1 - k * 0.6); }, 0, () => { roll.position.set(0, 1.02, 0.36); roll.rotation.z = 0; roll.scale.setScalar(1); go(); }); },
    scan() { jump(get("scan"), 2.8, Math.PI * 2); },
  };
  function unwrap(k: number) {
    const e = out(clamp(k * 1.7)), [gx, gz, gr, gs] = get("gift").spot, side = room === ROOMS.tall ? 0.55 : 1;
    box.lid.position.set(e * 0.95 * side, 1.2 + Math.sin(e * Math.PI) * 1.1 - e * 0.62, -e * 1.15); box.lid.rotation.set(-e * 0.35, e * 0.5, -e * 1.05);
    const hit = get("gift").hit, wide = SIZE.gift[1]; hit.scale.set(1 + e * 0.75, 1 + e * 0.5, 1); hit.position.set(e * 0.3, (wide / 2) * (1 + e * 0.5), 0); // the open lid and the cards count as the gift
    cards.forEach((c, i) => { const q = clamp((k - 0.2 - i * 0.12) / 0.5), u = out(q), s = gs * mix(0.25, room === ROOMS.tall ? 0.94 : 0.92, u); c.visible = q > 0; c.position.set(gx + (i - 1) * 0.36 * gs * 2 * u - (room === ROOMS.tall ? 0.25 : 0.35) * u, mix(0.7, 2.62 - i * 0.42, u) * gs + 0.25 * Math.sin(q * Math.PI), gz + (0.1 + i * 0.22) * u); c.rotation.set(-0.08 * u - (1 - u) * 1.2, gr * 0.4 * u + (1 - u) * (3.5 + i), (1 - i) * 0.16 * u); c.scale.setScalar(s); });
  }
  function act(a: Act) { if (a === "gift" && open && focus !== a) { open = 0; unwrap(0); } focus = a; eye.tf = opt.still ? 0 : 1; doing[a](); opt.picked(a, PAINTS[paint][1]); wake(); }
  function rest() { focus = null; eye.tf = 0; opt.picked(null, PAINTS[paint][1]); wake(); }

  // ---- drawing
  function size() {
    const w = host.clientWidth, h = host.clientHeight, H = canvas.clientHeight, T = -canvas.offsetTop; if (!w || !h) return;
    room = w < 720 ? ROOMS.tall : ROOMS.wide; for (const t of things) t.spot = room.spots[t.name] as Spot;
    gl.setPixelRatio(dpr); gl.setSize(w, H, false); cam.aspect = w / h; const d = Math.hypot(room.eye[1] - room.look[1], room.eye[2]); cam.fov = (2 * Math.atan(Math.max(room.h / 2, room.w / 2 / cam.aspect) / d) * 180) / Math.PI; cam.setViewOffset(w, h, 0, -T, w, H); unwrap(open); wake();
  }
  function tick(now: number) {
    raf = 0; const ms = last ? now - last : 16; last = now; const dt = Math.min(ms, 34) / 1000; let busy = tweens.length > 0 || !!held;
    if (!opt.still && ms < 400 && count < 400) { count += 1; slow = slow * 0.9 + ms * 0.1; if (count > 20 && slow > 30 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); count = 0; slow = 0; gl.setPixelRatio(dpr); gl.setSize(canvas.clientWidth, canvas.clientHeight, false); } else if (count > 40 && slow > 45 && gl.shadowMap.enabled) { gl.shadowMap.enabled = false; key.castShadow = false; floor.visible = false; count = 0; slow = 0; } }
    for (const w of [...tweens]) { w.t += Math.min(ms, 50); const k = clamp((w.t - w.wait) / w.ms); if (w.t >= w.wait) w.run(k); if (k === 1) { tweens.splice(tweens.indexOf(w), 1); w.end?.(); } }
    const ease = (from: number, to: number, speed: number) => { if (opt.calm) return to; const v = mix(from, to, 1 - Math.exp(-speed * dt)); if (Math.abs(v - to) > 0.0006) { busy = true; return v; } return to; };
    eye.x = ease(eye.x, eye.tx, 5); eye.y = ease(eye.y, eye.ty, 5); eye.f = ease(eye.f, eye.tf, 4.2); eye.orbit = ease(eye.orbit, eye.to, held ? 16 : 4);
    const s = opt.calm ? 0 : scroll;
    things.forEach((t, i) => {
      const lift = held?.t === t ? 0.22 : over === t ? 0.1 : 0; t.up = ease(t.up, lift, 14);
      if (t.y > 0 || t.vy !== 0) { t.vy -= 19 * dt; t.y += t.vy * dt; if (t.y <= 0) { t.y = 0; t.vy = t.vy < -1.1 ? -t.vy * 0.32 : 0; } busy = true; }
      if (held?.t !== t) { t.vr += ((t.to - t.r) * 70 - t.vr * 11) * dt; t.r += t.vr * dt; if (Math.abs(t.vr) > 0.004 || Math.abs(t.to - t.r) > 0.002) busy = true; else { t.vr = 0; t.r = t.to = 0; } }
      const [x, z, r, k] = t.spot, y = t.y + t.up, squash = t.y === 0 && t.vy === 0 ? 0 : clamp(t.vy * 0.012, -0.05, 0.05), away = s * s * (1.4 + ((i * 5) % 4) * 0.8);
      t.o.position.set(x * (1 + s * 0.45), y + away, z); t.o.rotation.set(s * 0.25 * (i % 2 ? 1 : -1), r + t.r + s * (i % 2 ? 1.1 : -1.1), s * 0.3 * (i % 3 - 1)); t.o.scale.set(k * (1 - squash), k * (1 + squash), k * (1 - squash));
      const u = t.o.userData.under as Mesh<PlaneGeometry, MeshBasicMaterial>; u.position.set(t.o.position.x, 0.006, z); u.rotation.z = r; u.scale.setScalar(k); u.material.opacity = 0.75 / (1 + (y + away) * 2.2);
    });
    hop.forEach((h, i) => { if (h.y > 0 || h.v > 0) { h.v -= 16 * dt; h.y += h.v * dt; h.r += h.v * dt * 1.4; if (h.y <= 0) { h.y = 0; h.v = h.v < -1.4 ? -h.v * 0.3 : 0; } busy = true; } const tall = room === ROOMS.tall; dummy.position.set((tall ? -0.55 : -1.3) + Math.sin(i * 2.4) * (tall ? 1.35 : 3.2), 0.075 + h.y * 0.5 + s * s * (1 + i * 0.2), (tall ? 3.1 : 2.3) + Math.cos(i * 1.9) * 0.45); dummy.rotation.set(-Math.PI / 2 + 0.2 * Math.sin(i) + h.r, 0, i * 1.3 + h.r); dummy.scale.setScalar(tall ? 0.13 : 0.15); dummy.updateMatrix(); beans.setMatrixAt(i, dummy.matrix); }); beans.instanceMatrix.needsUpdate = true;
    // the camera leans in on whatever was picked, and follows the pointer a little
    const p = focus ? get(focus) : null; if (p) { spotAt.set(p.spot[0], SIZE[p.name][1] * p.spot[3] * (focus === "gift" ? 0.95 : 0.55), p.spot[1]); if (eye.f < 0.02) aim.copy(spotAt); aim.x = ease(aim.x, spotAt.x, 5); aim.y = ease(aim.y, spotAt.y, 5); aim.z = ease(aim.z, spotAt.z, 5); }
    const f = both(eye.f), near = room === ROOMS.tall ? 0.26 : 0.24; pos.set(room.eye[0], room.eye[1], room.eye[2]); look.set(room.look[0], room.look[1], room.look[2]); pos.lerp(aim, f * near); look.lerp(aim, f * 0.55);
    const a = eye.orbit + eye.x * 0.07, X = pos.x - look.x, Z = pos.z - look.z; cam.position.set(look.x + X * Math.cos(a) + Z * Math.sin(a), pos.y + eye.y * 0.35 + s * 1.1, look.z - X * Math.sin(a) + Z * Math.cos(a)); cam.lookAt(look.x, look.y + s * 0.9, look.z);
    gl.render(scene, cam); if (busy) wake(); else last = 0;
  }
  function wake() { if (!raf && seen && !dead) raf = requestAnimationFrame(tick); }

  // ---- pointer, scroll, size
  const ray = new Raycaster(), m = new Vector2(), find = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); m.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(m, cam); const h = ray.intersectObjects(things.map((t) => t.hit), false)[0]; return h ? get(h.object.userData.name as Name) : null; };
  const down = (e: PointerEvent) => { if (e.button) return; const t = find(e); held = { t, x: e.clientX, y: e.clientY, from: t ? t.r : eye.orbit, moved: false, id: e.pointerId }; if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId); wake(); };
  const move = (e: PointerEvent) => {
    if (held && held.id === e.pointerId) { const d = e.clientX - held.x; if (!held.moved && Math.hypot(d, e.clientY - held.y) > 7) { held.moved = true; canvas.setPointerCapture(e.pointerId); } if (held.moved && !opt.calm) { if (held.t) { const r = held.from + d * 0.013; held.t.vr = clamp((r - held.t.r) * 30, -14, 14); held.t.r = r; } else eye.to = clamp(held.from + d * 0.0022, -0.55, 0.55); } wake(); return; }
    if (e.pointerType !== "mouse") return; const t = find(e); if (t !== over) { over = t; canvas.style.cursor = t ? "pointer" : "grab"; } eye.tx = m.x; eye.ty = m.y; wake();
  };
  const up = (e: PointerEvent) => { const h = held; if (!h || h.id !== e.pointerId) return; held = null; eye.to = 0; if (h.t && h.moved) { const turn = Math.PI * 2; h.t.to = Math.round((h.t.r + h.t.vr * 0.12) / turn) * turn; } else if (!h.moved && e.type === "pointerup") { if (!h.t) { if (focus) rest(); } else if (isAct(h.t.name)) act(h.t.name); else jump(h.t, 3.6, Math.PI * 2 * (h.t.o.position.x < 0 ? 1 : -1)); } wake(); };
  const leave = () => { over = null; eye.tx = eye.ty = 0; wake(); };
  const onScroll = () => { const r = host.getBoundingClientRect(), v = clamp(-r.top / Math.max(1, r.height)); if (v !== scroll) { scroll = v; wake(); } };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; wake(); } }), ro = new ResizeObserver(size);
  const lost = (e: Event) => { e.preventDefault(); free(); opt.failed(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("webglcontextlost", lost); addEventListener("scroll", onScroll, { passive: true }); io.observe(host); ro.observe(host); size(); onScroll(); if (!opt.still) { cancelAnimationFrame(raf); raf = -1; await gl.compileAsync(scene, cam); raf = 0; if (dead) return { act, rest, hello, free }; } if (raf) cancelAnimationFrame(raf); raf = 0; tick(performance.now()); if (opt.still) tick(performance.now());

  /** Once, when it first appears: everything hops from left to right, then the gift opens and a bill prints. */
  function hello() { if (opt.calm) return; [...things].sort((a, b) => a.spot[0] - b.spot[0]).forEach((t, i) => tween(1, () => {}, i * 65, () => jump(t, 2.4))); tween(1, () => {}, 1150, () => { if (!focus && !open) doing.gift(); }); tween(1, () => {}, 1900, () => { if (!focus) doing.bill(); }); }
  function free() {
    if (dead) return; dead = true; make.forget(); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("scroll", onScroll);
    canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("webglcontextlost", lost);
    scene.traverse((o) => { if (!(o instanceof Mesh)) return; o.geometry.dispose(); for (const x of ([] as Material[]).concat(o.material)) { for (const v of Object.values(x)) if (v instanceof CanvasTexture) v.dispose(); x.dispose(); } }); scene.environment?.dispose(); gl.dispose();
  }
  return { act, rest, hello, free };
}

/** Lets the page answer a touch or draw a frame between two pieces of work. */
const breathe = () => new Promise<void>((r) => setTimeout(r));
/** Soft light from big windows, for reflections. */
function studio(gl: WebGLRenderer) {
  const s = new Scene(), light = (x: number, y: number, z: number, w: number, h: number, c: string, k: number) => { const p = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
  s.add(new Mesh(new SphereGeometry(30, 16, 12), new MeshBasicMaterial({ color: new Color("#dadad6"), side: BackSide })));
  light(-9, 9, 7, 9, 7, "#fff6ec", 6); light(11, 5, 5, 3, 11, "#ffffff", 5); light(0, 14, -3, 16, 5, "#ffffff", 4); light(-13, 0, -3, 3, 14, "#ffffff", 3); light(14, -3, -6, 6, 12, "#1b1d1c", 1); light(0, -12, 4, 26, 16, "#b9a48c", 0.7);
  const p = new PMREMGenerator(gl), t = p.fromScene(s, 0.04).texture; p.dispose(); return t;
}
/** The dark patch where a thing touches the counter. */
const shade = () => make.sheet(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgb(34 30 20 / 0.62)"); r.addColorStop(0.45, "rgb(34 30 20 / 0.28)"); r.addColorStop(1, "rgb(34 30 20 / 0)"); g.clearRect(0, 0, 128, 128); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
