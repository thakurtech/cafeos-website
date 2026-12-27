import { BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer, BackSide, DoubleSide, type Material } from "three";
import { appScreen, bill, camera, corners, giftCard, GREEN, HOT, INK, keep, kitchen, loadPictures, menu, PAINTS, passCard, stampCard, tableCard } from "./draw";
import * as make from "./things";

export type Act = "scan" | "kitchen" | "bill" | "app" | "gift" | "pickup";
type Name = Act | "cup" | "cup2" | "donut";
type Spot = [x: number, z: number, turn: number, size: number];
type Spring = { p: number; v: number; to: number };
type Thing = { name: Name; o: Group; hit: Mesh; spot: Spot; r: number; y: number; vy: number; up: number; x: Spring; z: Spring; turn: Spring; tip: Spring; auto: boolean };
type Tween = { t: number; wait: number; ms: number; run: (k: number) => void; end?: () => void; lane?: string };
export type Options = { link: string; calm: boolean; still?: boolean; picked: (a: Act | null, colour: string) => void; touched?: () => void; failed: () => void };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, k: number) => a + (b - a) * k, out = (k: number) => 1 - (1 - k) ** 3, both = (k: number) => k * k * (3 - 2 * k);
/** Where things stand. The camera keeps a box of w by h in view, so the still picture and the live scene line up. */
const ROOMS = {
  wide: { eye: [0, 3.3, 12.1], look: [0, 1.46, 0], w: 10.9, h: 4.25, spots: { pickup: [0.2, -2.6, 0, 1.2], kitchen: [-3.15, -1.2, 0.3, 1], scan: [2.95, -1.3, -0.26, 0.95], app: [-1.15, 0.5, 0.2, 0.78], bill: [1.2, 0.95, -0.2, 0.66], gift: [4.4, 0.25, -0.4, 0.7], cup: [-4.45, 0.75, -0.2, 0.72], cup2: [-2.4, 1.05, 0.5, 0.66], donut: [-0.05, 2.1, 0, 0.42] } },
  tall: { eye: [0, 5.2, 16.6], look: [0, 1.3, 0], w: 4.8, h: 5.2, spots: { pickup: [0.44, -3.4, 0, 1.24], kitchen: [-1.22, -0.9, 0.22, 0.72], scan: [1.42, -1.9, -0.22, 0.86], app: [-0.5, 0.95, 0.14, 0.68], bill: [0.92, 1, -0.25, 0.54], gift: [1.42, 2.45, -0.4, 0.54], cup: [-1.62, 1.35, 0.1, 0.66], cup2: [-1.2, 2.45, 0.4, 0.56], donut: [0.4, 3.1, 0, 0.36] } },
} satisfies Record<string, { eye: number[]; look: number[]; w: number; h: number; spots: Record<Name, Spot> }>;
const SIZE: Record<Name, [number, number, number]> = { pickup: [1.8, 2.7, 0.9], kitchen: [3.6, 2.5, 0.9], scan: [2.1, 2.6, 0.7], app: [1.6, 3.15, 0.7], bill: [1.95, 1.9, 1.55], gift: [1.8, 1.9, 1.8], cup: [1.25, 1.75, 1.25], cup2: [1.25, 1.75, 1.25], donut: [2, 0.8, 2] };
const WIDTH: Record<Name, number> = { pickup: 1, kitchen: 1.6, scan: 1, app: 0.8, bill: 1, gift: 1, cup: 0.62, cup2: 0.62, donut: 0.95 };
const ACTS: Act[] = ["app", "kitchen", "gift", "bill", "scan", "pickup"], isAct = (n: Name): n is Act => (ACTS as string[]).includes(n);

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
  const lean = (o: Group, y: number, back: number) => { const G = new Group(); o.position.y = y; o.rotation.x = back; G.add(o); return G; }, flat = make.donut(); flat.rotation.x = -Math.PI / 2; flat.position.y = 0.33; const dish = new Group(); dish.add(flat);
  const makers: [Name, () => Group][] = [["pickup", make.bag], ["kitchen", () => lean(make.tablet(kds), 1.3, -0.18)], ["scan", () => make.stand(make.sheet(512, 688, (g) => tableCard(g, opt.link)))], ["app", () => lean(make.phone(app), 1.55, -0.1)], ["bill", () => printer], ["gift", () => box], ["cup", () => make.cup(HOT, INK)], ["cup2", () => make.cup(GREEN, "#fdfaf4")], ["donut", () => dish]];
  const parts = {} as Record<Name, Group>; for (const [n, f] of makers) { parts[n] = f(); await breathe(); }
  const rest0 = (): Spring => ({ p: 0, v: 0, to: 0 }), ring = make.ripple(); root.add(ring);
  const soft = shade(), unseen = new MeshBasicMaterial();
  const things = (Object.keys(parts) as Name[]).map((name): Thing => {
    const o = new Group(), [w, h, d] = SIZE[name], hit = new Mesh(new BoxGeometry(w, h, d), unseen); hit.position.y = h / 2; hit.visible = false; hit.userData.name = name;
    const under = new Mesh(new PlaneGeometry(w * 1.45, d * 1.7), new MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.position.y = 0.006; root.add(under); o.userData.under = under;
    o.add(parts[name], hit); root.add(o); return { name, o, hit, spot: [0, 0, 0, 1], r: WIDTH[name], y: 0, vy: 0, up: 0, x: rest0(), z: rest0(), turn: rest0(), tip: rest0(), auto: false };
  });
  const get = (n: Name) => things.find((t) => t.name === n)!;
  const cards = [make.flatCard(stampCard, "#fff6ea"), make.flatCard(passCard, "#1f5a45"), make.flatCard(giftCard, "#d2400d")]; await breathe(); cards.forEach((c) => { c.visible = false; root.add(c); });
  const N = 9, beans = new InstancedMesh(make.beanShape(), make.matte("#4a2716", { roughness: 0.42 }), N), dummy = new Object3D(), hop = Array.from({ length: N }, () => ({ y: 0, v: 0, r: 0, x: { p: 0, v: 0, to: 0 } as Spring, z: { p: 0, v: 0, to: 0 } as Spring })); beans.castShadow = true; beans.frustumCulled = false; root.add(beans);

  // ---- state
  let room: (typeof ROOMS)["wide" | "tall"] = ROOMS.wide, paint = 0, orders = 1, open = 0, raf = 0, last = 0, seen = true, dead = false, scroll = 0, focus: Act | null = null, slow = 0, count = 0, dpr = Math.min(devicePixelRatio || 1, 2), unit = 0.01;
  let held: { t: Thing | null; x: number; y: number; from: number; moved: boolean; id: number } | null = null, over: Thing | null = null, mover: Thing | null = null;
  const eye = { x: 0, y: 0, tx: 0, ty: 0, f: 0, tf: 0, orbit: 0, to: 0 }, spotAt = new Vector3(), aim = new Vector3(), pos = new Vector3(), look = new Vector3(), poke = new Vector3(0, 0, 99), tweens: Tween[] = [];
  const tween = (ms: number, run: Tween["run"], wait = 0, end?: () => void, lane?: string) => { if (opt.calm) { run(1); end?.(); return; } tweens.push({ t: 0, wait, ms, run, end, lane }); wake(); };
  const cut = (lane: string) => { for (const w of tweens.filter((x) => x.lane === lane)) tweens.splice(tweens.indexOf(w), 1); };
  const jump = (t: Thing, v = 3.2, turn = 0) => { if (opt.calm) return; t.vy += v; t.turn.to += turn; hop.forEach((h, i) => { h.v += v * (0.3 + 0.25 * ((i * 7) % 5) / 4); }); wake(); };
  const splash = (x: number, z: number, size: number) => { if (opt.calm) return; cut("ring"); ring.position.x = x; ring.position.z = z; ring.scale.setScalar(size); ring.visible = true; tween(480, (k) => { ring.material.uniforms.k.value = k; }, 0, () => { ring.visible = false; }, "ring"); };
  /** Flies a thing to a place. If anything interrupts, its springs simply bring it home. */
  const fly = (t: Thing, ms: number, path: (k: number) => { x: number; y: number; z: number; turn?: number; tip?: number }, end?: () => void, wait = 0) => tween(ms, (k) => { const g = path(k); t.auto = true; mover = t; t.x.p = g.x; t.y = g.y; t.z.p = g.z; t.turn.p = g.turn ?? 0; t.tip.p = g.tip ?? 0; t.x.v = t.z.v = t.turn.v = t.vy = 0; }, wait, end, "fly");
  const land = (t: Thing) => { t.auto = false; if (mover === t) mover = null; wake(); };
  const stopFlying = () => { cut("fly"); things.forEach(land); };

  // ---- what each thing does
  const homes = PAINTS.map((_, i) => keep((g) => appScreen(g, i))), view = keep((g) => camera(g, opt.link)), list = keep(menu);
  const doing: Record<Act, () => void> = {
    app() { const from = paint; paint = (paint + 1) % PAINTS.length; const to = paint; jump(get("app"), 2.9, Math.PI * 2); tween(300, (k) => app.paint((g) => { homes[from](g); g.save(); g.beginPath(); g.arc(277, 520, both(k) * 1000, 0, 7); g.clip(); homes[to](g); g.restore(); }), 60, undefined, "screen"); },
    scan() { const a = get("app"), b = get("scan"), dx = b.spot[0] - a.spot[0] - 0.75 * b.spot[3], dz = b.spot[1] + 0.95 - a.spot[1], up = 0.42; if (opt.calm) return app.paint(list);
      app.paint((g) => { view(g); corners(g, 0); }); fly(a, 300, (k) => { const e = out(k); return { x: dx * e, y: up * e + Math.sin(k * Math.PI) * 0.55, z: dz * e, turn: 0.1 * e, tip: Math.sin(k * Math.PI) * -0.22 }; });
      tween(330, (k) => app.paint((g) => { view(g); corners(g, out(k)); }), 260, () => { jump(b, 1.4); splash(b.spot[0], b.spot[1] + 0.3, 3.4 * b.spot[3]); buzz(12); }, "fly");
      tween(150, (k) => app.paint((g) => { view(g); corners(g, 1); g.save(); g.beginPath(); g.arc(277, 491, k * 900, 0, 7); g.clip(); list(g); g.restore(); }), 640, undefined, "fly");
      fly(a, 320, (k) => { const e = both(k); return { x: dx * (1 - e), y: up * (1 - e) + Math.sin(k * Math.PI) * 0.6, z: dz * (1 - e), turn: 0.1 * (1 - e), tip: Math.sin(k * Math.PI) * 0.18 }; }, () => { land(a); jump(a, 1.1); }, 900); },
    kitchen() { orders += 1; const n = orders, a = get("app"), b = get("kitchen"), s = b.spot[3]; jump(a, 1.7); cut("slip"); slip.visible = !opt.calm;
      tween(420, (k) => { const e = both(k), h = Math.sin(k * Math.PI); slip.position.set(mix(a.spot[0], b.spot[0] - 0.95 * s, e), mix(1.6 * a.spot[3], 1.5 * s, e) + h * 0.9, mix(a.spot[1] + 0.4, b.spot[1] + 0.5, e) + h * 0.9); slip.rotation.set(-0.3 * h, mix(0.4, 0.3, e) - Math.sin(k * 6.3) * 0.5, -0.35 * h); slip.scale.setScalar(mix(0.35, 1.05, out(clamp(k * 3))) * s * 1.2); }, 60, () => { slip.visible = false; b.tip.v += 0.9; jump(b, 1.5); splash(b.spot[0], b.spot[1] + 0.3, 5 * s); buzz(12); tween(300, (k) => kds.paint((g) => kitchen(g, k, n)), 0, undefined, "slip"); }, "slip"); },
    gift() { const to = open ? 0 : 1, t = get("gift"); jump(t, to ? 2.7 : 1.4); if (to) splash(t.spot[0], t.spot[1], 5 * t.spot[3]); tween(to ? 720 : 360, (k) => { open = to ? k : 1 - k; unwrap(open); }, 50, () => { open = to; unwrap(to); if (!to) jump(t, 1.2); }, "gift"); },
    bill() { const t = get("bill"); cut("bill"); const go = () => { jump(t, 1.3); tween(520, (k) => { roll.feed(mix(0.05, 1.62, k < 1 ? Math.floor(k * 12) / 12 : 1)); t.tip.v += k < 1 ? Math.sin(k * 90) * 0.12 : 0; }, 0, undefined, "bill"); }; if (opt.calm) return roll.feed(1.62); tween(200, (k) => { roll.position.set(k * 0.5, 1.02 + k * k * 2.6, 0.36 + k * 0.7); roll.rotation.z = -k * 0.7; roll.scale.setScalar(1 - k * 0.7); }, 0, () => { roll.position.set(0, 1.02, 0.36); roll.rotation.z = 0; roll.scale.setScalar(1); go(); }, "bill"); },
    pickup() { const c = get("cup2"), b = get("pickup"), dx = b.spot[0] - c.spot[0], dz = b.spot[1] - c.spot[1], rim = 2.75 * b.spot[3]; if (opt.calm) return; jump(b, 1.2);
      fly(c, 330, (k) => ({ x: dx * both(k), y: rim * out(k) + Math.sin(k * Math.PI) * 0.5, z: dz * both(k), turn: k * Math.PI * 2, tip: Math.sin(k * Math.PI) * -0.3 }));
      fly(c, 150, (k) => ({ x: dx, y: mix(rim, 0.25, k * k), z: dz }), () => { jump(b, 2.2); b.tip.v += 1.6; splash(b.spot[0], b.spot[1] + 0.5, 4 * b.spot[3]); buzz(14); }, 330);
      fly(c, 170, (k) => ({ x: dx, y: mix(0.25, rim, out(k)), z: dz }), undefined, 1250);
      fly(c, 330, (k) => ({ x: dx * (1 - both(k)), y: rim * (1 - k * k) + Math.sin(k * Math.PI) * 0.4, z: dz * (1 - both(k)), turn: -k * Math.PI * 2 }), () => { land(c); jump(c, 1.4); }, 1420); },
  };
  const buzz = (ms: number) => { if (byHand && !opt.calm) navigator.vibrate?.(ms); }; let byHand = false;
  function unwrap(k: number) {
    const e = out(clamp(k * 1.9)), [gx, gz, gr, gs] = get("gift").spot, side = room === ROOMS.tall ? 0.55 : 1;
    box.lid.position.set(e * 0.95 * side, 1.2 + Math.sin(e * Math.PI) * 1.1 - e * 0.62, -e * 1.15); box.lid.rotation.set(-e * 0.35, e * 0.5, -e * 1.05);
    const hit = get("gift").hit, wide = SIZE.gift[1]; hit.scale.set(1 + e * 0.75, 1 + e * 0.5, 1); hit.position.set(e * 0.3, (wide / 2) * (1 + e * 0.5), 0); // the open lid and the cards count as the gift
    cards.forEach((c, i) => { const q = clamp((k - 0.12 - i * 0.12) / 0.6), u = out(q), pop = Math.sin(q * Math.PI) * 0.45, s = gs * mix(0.25, room === ROOMS.tall ? 0.94 : 0.92, u); c.visible = q > 0; c.position.set(gx + (i - 1) * 0.36 * gs * 2 * u - (room === ROOMS.tall ? 0.25 : 0.35) * u, mix(0.7, 2.62 - i * 0.42, u) * gs + pop, gz + (0.1 + i * 0.22) * u); c.rotation.set(-0.08 * u - (1 - u) * 1.2, gr * 0.4 * u + (1 - u) * (3.5 + i), (1 - i) * 0.16 * u); c.scale.setScalar(s); });
  }
  function act(a: Act, hand = true) { byHand = hand; stopFlying(); if (a === "gift" && open && focus !== a) { open = 0; unwrap(0); } focus = a; eye.tf = opt.still ? 0 : 1; doing[a](); const t = get(a); if (a !== "scan" && a !== "kitchen" && a !== "pickup") splash(t.spot[0], t.spot[1], 4.2 * t.spot[3]); buzz(9); opt.picked(a, PAINTS[paint][1]); wake(); }
  function rest() { focus = null; eye.tf = 0; opt.picked(null, PAINTS[paint][1]); wake(); }
  /** Tapping the empty counter sends a wave through everything on it. */
  function wave(p: Vector3) { byHand = true; buzz(8); splash(p.x, p.z, room === ROOMS.tall ? 6 : 9); for (const t of things) tween(1, () => {}, 30 + Math.hypot(t.spot[0] - p.x, t.spot[1] - p.z) * 45, () => { t.tip.v += (t.spot[0] > p.x ? -1 : 1) * 0.8; jump(t, 2.3); }); }

  // ---- drawing
  let top = 0, tall = 1;
  const spring = (s: Spring, k: number, c: number, dt: number) => { s.v += ((s.to - s.p) * k - s.v * c) * dt; s.p += s.v * dt; if (Math.abs(s.v) < 0.006 && Math.abs(s.to - s.p) < 0.002) { s.v = 0; s.p = s.to; return false; } return true; };
  function size() {
    const w = host.clientWidth, h = host.clientHeight, H = canvas.clientHeight, T = -canvas.offsetTop; if (!w || !h) return; dpr = Math.min(dpr, Math.max(1, Math.sqrt(2.4e6 / (w * H)))); // never more than 2.4 million points
    room = w < 720 ? ROOMS.tall : ROOMS.wide; for (const t of things) t.spot = room.spots[t.name] as Spot;
    gl.setPixelRatio(dpr); gl.setSize(w, H, false); cam.aspect = w / h; const d = Math.hypot(room.eye[1] - room.look[1], room.eye[2]); cam.fov = (2 * Math.atan(Math.max(room.h / 2, room.w / 2 / cam.aspect) / d) * 180) / Math.PI; cam.setViewOffset(w, h, 0, -T, w, H); unit = (2 * Math.tan((cam.fov * Math.PI) / 360) * d) / h; const b = host.getBoundingClientRect(); top = b.top + scrollY; tall = b.height; unwrap(open); wake();
  }
  function tick(now: number) {
    raf = 0; const ms = last ? now - last : 16; last = now; const dt = Math.min(ms, 34) / 1000; let busy = tweens.length > 0 || !!held;
    if (!opt.still && ms < 400 && count < 400) { count += 1; slow = slow * 0.9 + ms * 0.1; if (count > 20 && slow > 30 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); count = 0; slow = 0; gl.setPixelRatio(dpr); gl.setSize(canvas.clientWidth, canvas.clientHeight, false); } else if (count > 40 && slow > 45 && gl.shadowMap.enabled) { gl.shadowMap.enabled = false; key.castShadow = false; floor.visible = false; count = 0; slow = 0; } }
    for (const w of [...tweens]) { w.t += Math.min(ms, 50); const k = clamp((w.t - w.wait) / w.ms); if (w.t >= w.wait) w.run(k); if (k === 1) { tweens.splice(tweens.indexOf(w), 1); w.end?.(); } }
    const ease = (from: number, to: number, speed: number) => { if (opt.calm) return to; const v = mix(from, to, 1 - Math.exp(-speed * dt)); if (Math.abs(v - to) > 0.0006) { busy = true; return v; } return to; };
    eye.x = ease(eye.x, eye.tx, 9); eye.y = ease(eye.y, eye.ty, 9); eye.f = ease(eye.f, eye.tf, 7.5); eye.orbit = ease(eye.orbit, eye.to, held ? 22 : 6);
    const s = opt.calm ? 0 : scroll;
    const m = held?.moved && held.t ? held.t : mover;
    things.forEach((t, i) => {
      const mine = held?.t === t && held.moved; t.up = ease(t.up, mine ? Math.max(0.25, lifted) : held?.t === t ? 0.12 : over === t ? 0.12 : 0, 18);
      if (!t.auto) {
        if (t.y > 0 || t.vy !== 0) { t.vy -= 24 * dt; t.y += t.vy * dt; if (t.y <= 0) { const v = t.vy; t.y = 0; t.vy = v < -1.3 ? -v * 0.3 : 0; if (v < -1.3) t.tip.v += (i % 2 ? 0.16 : -0.16) * -v; } busy = true; }
        // whatever is carried past pushes the others aside
        if (m && m !== t) { const ax = m.spot[0] + m.x.p, az = m.spot[1] + m.z.p, bx = t.spot[0], bz = t.spot[1], d = Math.hypot(bx - ax, bz - az) || 0.01, push = m.y + m.up > 1.3 ? 0 : Math.max(0, Math.min((m.r * m.spot[3] + t.r * t.spot[3]) * 0.95, Math.hypot(bx - m.spot[0], bz - m.spot[1])) - d); t.x.to = ((bx - ax) / d) * push; t.z.to = ((bz - az) / d) * push * 0.6; if (push) t.tip.to = clamp(-(bx - ax) / d * push * 0.35, -0.25, 0.25); else t.tip.to = 0; } else if (!m) t.x.to = t.z.to = t.tip.to = 0;
        if (mine) t.tip.to = clamp(-t.x.v * 0.045, -0.4, 0.4);
        const a = spring(t.x, mine ? 420 : 170, mine ? 34 : 17, dt), b = spring(t.z, mine ? 420 : 170, mine ? 34 : 17, dt), c = spring(t.turn, 95, 13.5, dt), e = spring(t.tip, 230, 13, dt); if (a || b || c || e) busy = true; else if (t.turn.p) t.turn.p = t.turn.to = 0;
      } else busy = true;
      const [x, z, r, k] = t.spot, y = t.y + t.up, away = s * s * (1.8 + ((i * 5) % 4) * 1.1);
      t.o.position.set(x * (1 + s * 0.6) + t.x.p, y + away, z + t.z.p + s * s * 1.5); t.o.rotation.set(s * 0.4 * (i % 2 ? 1 : -1), r + t.turn.p + s * (i % 2 ? 1.7 : -1.7), t.tip.p + s * 0.5 * (i % 3 - 1)); t.o.scale.setScalar(k);
      const u = t.o.userData.under as Mesh<PlaneGeometry, MeshBasicMaterial>; u.position.set(t.o.position.x, 0.006, z + t.z.p); u.rotation.z = r; u.scale.setScalar(k); u.material.opacity = 0.75 / (1 + (y + away) * 2.2);
    });
    hop.forEach((h, i) => { if (h.y > 0 || h.v > 0) { h.v -= 22 * dt; h.y += h.v * dt; h.r += h.v * dt * 1.4; if (h.y <= 0) { h.y = 0; h.v = h.v < -1.4 ? -h.v * 0.3 : 0; } busy = true; } const tall = room === ROOMS.tall; const bx = (tall ? -0.55 : -1.3) + Math.sin(i * 2.4) * (tall ? 1.35 : 3.2), bz = (tall ? 3.1 : 2.3) + Math.cos(i * 1.9) * 0.45, gap = Math.hypot(bx - poke.x, bz - poke.z) || 0.01, shove = Math.max(0, 0.95 - gap); h.x.to = ((bx - poke.x) / gap) * shove; h.z.to = ((bz - poke.z) / gap) * shove; if ([spring(h.x, 120, 13, dt), spring(h.z, 120, 13, dt)].some(Boolean)) busy = true;
      dummy.position.set(bx + h.x.p, 0.075 + h.y * 0.5 + s * s * (1 + i * 0.2), bz + h.z.p); dummy.rotation.set(-Math.PI / 2 + 0.2 * Math.sin(i) + h.r + h.z.p * 4, h.x.p * 4, i * 1.3 + h.r); dummy.scale.setScalar(tall ? 0.13 : 0.15); dummy.updateMatrix(); beans.setMatrixAt(i, dummy.matrix); }); beans.instanceMatrix.needsUpdate = true;
    // the camera leans in on whatever was picked, and follows the pointer a little
    const p = focus ? get(focus) : null; if (p) { spotAt.set(p.spot[0], SIZE[p.name][1] * p.spot[3] * (focus === "gift" ? 0.95 : 0.55), p.spot[1]); if (eye.f < 0.02) aim.copy(spotAt); aim.x = ease(aim.x, spotAt.x, 8); aim.y = ease(aim.y, spotAt.y, 8); aim.z = ease(aim.z, spotAt.z, 8); }
    const f = both(eye.f), near = room === ROOMS.tall ? 0.22 : 0.24; pos.set(room.eye[0], room.eye[1], room.eye[2]); look.set(room.look[0], room.look[1], room.look[2]); pos.lerp(aim, f * near); look.lerp(aim, f * 0.55); look.y -= f * (room === ROOMS.tall ? 0.12 : 0.3); pos.y -= f * 0.15;
    const a = eye.orbit + eye.x * 0.13, X = pos.x - look.x, Z = pos.z - look.z; cam.position.set(look.x + X * Math.cos(a) + Z * Math.sin(a), pos.y + eye.y * 0.55 + s * 1.1, look.z - X * Math.sin(a) + Z * Math.cos(a)); cam.lookAt(look.x, look.y + s * 0.9, look.z);
    gl.render(scene, cam); if (busy) wake(); else last = 0;
  }
  function wake() { if (!raf && seen && !dead) raf = requestAnimationFrame(tick); }

  // ---- pointer, scroll, size
  const ray = new Raycaster(), m = new Vector2(), find = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); m.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(m, cam); const h = ray.intersectObjects(things.map((t) => t.hit), false)[0]; return h ? get(h.object.userData.name as Name) : null; };
  let lifted = 0; const at = new Vector3(), floorAt = (e: PointerEvent) => { find(e); const o = ray.ray.origin, d = ray.ray.direction; return at.copy(d).multiplyScalar(-o.y / d.y).add(o); };
  const down = (e: PointerEvent) => { if (e.button) return; const t = find(e); opt.touched?.(); held = { t, x: e.clientX, y: e.clientY, from: eye.orbit, moved: false, id: e.pointerId }; lifted = 0; if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId); wake(); };
  const move = (e: PointerEvent) => {
    if (held && held.id === e.pointerId) {
      const dx = e.clientX - held.x, dy = e.clientY - held.y; if (!held.moved && Math.hypot(dx, dy) > 7) { held.moved = true; canvas.setPointerCapture(e.pointerId); if (held.t) { stopFlying(); byHand = true; buzz(8); } }
      if (held.moved && !opt.calm) { if (held.t) { const t = held.t; t.x.to = dx * unit; lifted = Math.max(0.25, -dy * unit); t.z.to = clamp(dy * unit * 1.3, 0, 1.6); t.turn.to = clamp(dx * unit * 0.8, -2.6, 2.6); } else { eye.to = clamp(held.from + dx * 0.0032, -0.7, 0.7); poke.copy(floorAt(e)); } } wake(); return;
    }
    if (e.pointerType !== "mouse") return; const t = find(e); if (t !== over) { over = t; canvas.style.cursor = t ? "grab" : "default"; } eye.tx = m.x; eye.ty = m.y; poke.copy(floorAt(e)); wake();
  };
  const up = (e: PointerEvent) => {
    const h = held; if (!h || h.id !== e.pointerId) return; held = null; eye.to = 0; if (e.pointerType !== "mouse") poke.set(0, 0, 99);
    if (h.t && h.moved) { const t = h.t, fast = Math.abs(t.x.v) > 5; t.y += t.up; t.up = 0; t.vy = fast ? 2.4 : 0; t.x.to = t.z.to = t.tip.to = 0; t.turn.to = fast ? Math.PI * 2 * Math.sign(t.x.v) : 0; }
    else if (!h.moved && e.type === "pointerup") { if (!h.t) { if (focus) rest(); wave(floorAt(e).clone()); } else if (isAct(h.t.name)) act(h.t.name); else { byHand = true; buzz(9); splash(h.t.spot[0], h.t.spot[1], 3.4 * h.t.spot[3]); jump(h.t, 4, Math.PI * 2 * (h.t.o.position.x < 0 ? 1 : -1)); } } wake();
  };
  const leave = () => { over = null; eye.tx = eye.ty = 0; poke.set(0, 0, 99); wake(); };
  const onScroll = () => { const v = clamp((scrollY - top) / Math.max(1, tall)); if (v !== scroll) { scroll = v; wake(); } };
  // tilting an Android phone looks around the counter a little
  let flat0: [number, number] | null = null; const tilt = (e: DeviceOrientationEvent) => { if (e.gamma === null || e.beta === null || !seen) return; flat0 ??= [e.gamma, e.beta]; flat0[0] += (e.gamma - flat0[0]) * 0.02; flat0[1] += (e.beta - flat0[1]) * 0.02; const x = clamp((e.gamma - flat0[0]) / 16, -1, 1), y = clamp((flat0[1] - e.beta) / 16, -1, 1); if (Math.hypot(x - eye.tx, y - eye.ty) > 0.07) { eye.tx = x; eye.ty = y; wake(); } };
  const tilts = !opt.calm && !opt.still && matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window && !("requestPermission" in DeviceOrientationEvent); if (tilts) addEventListener("deviceorientation", tilt);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; wake(); } }), ro = new ResizeObserver(size);
  const lost = (e: Event) => { e.preventDefault(); free(); opt.failed(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("webglcontextlost", lost); addEventListener("scroll", onScroll, { passive: true }); io.observe(host); ro.observe(host); size(); onScroll(); if (!opt.still) { cancelAnimationFrame(raf); raf = -1; await gl.compileAsync(scene, cam); raf = 0; if (dead) return { act, rest, hello, free }; } if (raf) cancelAnimationFrame(raf); raf = 0; tick(performance.now()); if (opt.still) tick(performance.now());

  /** Once, when it first appears: a wave runs through everything. */
  function hello() { if (opt.calm) return; for (const t of things) tween(1, () => {}, (t.spot[0] + 5) * 42, () => { t.tip.v += 0.7; jump(t, 2.6); }); }
  function free() {
    if (dead) return; dead = true; make.forget(); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("deviceorientation", tilt);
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
