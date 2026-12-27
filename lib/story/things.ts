import { BufferAttribute, InstancedMesh, Object3D, Color, ShaderMaterial, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { HOT, mark, say, type Pen } from "./draw";

/** The objects on the counter, built from simple shapes. One unit is about 5 cm. */
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export type Sheet = CanvasTexture & { paint: (f: (g: Pen) => void) => void };
export function sheet(w: number, h: number, draw?: (g: Pen) => void): Sheet {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!, t = new CanvasTexture(c) as Sheet; t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  t.paint = (f) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; f(g); t.needsUpdate = true; };
  if (draw) t.paint(draw); return t;
}
const made = new Map<string, MeshStandardMaterial>();
/** Same colour and finish, same material: that is what lets pack() join shapes. */
export const matte = (color: string, o: MeshStandardMaterialParameters = {}) => { const key = o.map ? "" : color + JSON.stringify(o), old = key && made.get(key); if (old) return old; const m = new MeshStandardMaterial({ color, roughness: 0.5, ...o }); if (key) made.set(key, m); return m; };
export const forget = () => made.clear();
/** Joins shapes that share a material, so there is far less to draw. */
function pack<T extends Group>(G: T): T {
  const by = new Map<Material, Mesh[]>(); for (const c of G.children) if (c instanceof Mesh && !(c instanceof InstancedMesh)) by.set(c.material as Material, [...(by.get(c.material as Material) ?? []), c]);
  for (const [m, list] of by) { if (list.length < 2) continue; const all = list.map((c) => { c.updateMatrix(); const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(c.matrix); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k); return g; }); const one = mesh(mergeGeometries(all)!, m, list[0].castShadow); G.remove(...list); G.add(one); }
  return G;
}
const shiny = (color: string, roughness = 0.4, clearcoat = 0.4) => new MeshPhysicalMaterial({ color, roughness, clearcoat, clearcoatRoughness: 0.25 });
const mesh = (g: BufferGeometry, m: Material, shade = true) => { const a = new Mesh(g, m); a.castShadow = a.receiveShadow = shade; return a; };
function outline(w: number, h: number, r: number) {
  const s = new Shape(), x = w / 2, y = h / 2, q = Math.PI / 2;
  s.moveTo(r - x, -y); s.absarc(x - r, r - y, r, -q, 0); s.absarc(x - r, y - r, r, 0, q); s.absarc(r - x, y - r, r, q, 2 * q); s.absarc(r - x, r - y, r, 2 * q, 3 * q); return s;
}
export function slab(w: number, h: number, d: number, r: number, b: number, m: Material) {
  const g = new ExtrudeGeometry(outline(w - 2 * b, h - 2 * b, Math.max(0.001, r - b)), { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, b - d / 2); return mesh(toCreasedNormals(g, 0.7), m);
}
export function plate(w: number, h: number, r: number, m: Material) {
  const g = new ShapeGeometry(outline(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return mesh(g, m, false);
}
const at = <T extends Mesh | Group>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
const screen = (t: CanvasTexture) => new MeshStandardMaterial({ color: 0, emissive: "#fff", emissiveMap: t, emissiveIntensity: 1, roughness: 0.25, envMapIntensity: 0.08 });

export function phone(t: CanvasTexture) {
  const G = new Group(), body = matte("#2a322e", { metalness: 0.9, roughness: 0.3 });
  G.add(slab(1.5, 3.1, 0.15, 0.25, 0.03, body), at(plate(1.462, 3.062, 0.232, matte("#050706", { roughness: 0.1 })), 0, 0, 0.0765), at(plate(1.385, 2.985, 0.195, screen(t)), 0, 0, 0.08));
  const back = shiny("#2f4a3f", 0.35, 0.6), b = at(plate(1.44, 3.04, 0.225, back), 0, 0, -0.0765); b.rotation.y = Math.PI; G.add(b, at(slab(0.36, 0.86, 0.07, 0.18, 0.02, back), 0.42, 0.98, -0.095));
  for (const y of [1.18, 0.78]) { const l = at(mesh(new CylinderGeometry(0.12, 0.12, 0.05, 24), matte("#0a0d10", { roughness: 0.1 })), 0.42, y, -0.13); l.rotation.x = Math.PI / 2; G.add(l); }
  for (const [x, y, h] of [[0.752, 0.55, 0.42], [-0.752, 0.75, 0.2], [-0.752, 0.4, 0.2]]) G.add(at(slab(0.03, h, 0.05, 0.012, 0.006, body), x, y, 0));
  return pack(G);
}
export function tablet(t: CanvasTexture) {
  const G = new Group(); G.add(slab(3.5, 2.36, 0.13, 0.17, 0.03, matte("#232a27", { metalness: 0.85, roughness: 0.35 })), at(plate(3.46, 2.32, 0.15, matte("#050706", { roughness: 0.1 })), 0, 0, 0.0665), at(plate(3.3, 2.16, 0.08, screen(t)), 0, 0, 0.07)); return G;
}
export function stand(t: CanvasTexture) {
  const G = new Group(), grain = sheet(256, 128, (g) => { g.fillStyle = "#b98352"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 110; i++) { const y = Math.random() * 128; g.strokeStyle = `rgb(100 62 28 / ${0.05 + Math.random() * 0.16})`; g.lineWidth = 0.4 + Math.random() * 1.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + Math.random() * 6 - 3, 160, y + Math.random() * 7 - 3, 256, y + Math.random() * 4 - 2); g.stroke(); } });
  grain.wrapS = grain.wrapT = RepeatWrapping; grain.repeat.set(0.4, 1.4);
  G.add(at(slab(1.72, 2.3, 0.07, 0.12, 0.02, matte("#fffdf9")), 0, 1.38, 0), at(plate(1.68, 2.257, 0.1, matte("#fff", { map: t, roughness: 0.7 })), 0, 1.38, 0.037), at(slab(2.06, 0.36, 0.62, 0.08, 0.03, matte("#fff", { map: grain, roughness: 0.55 })), 0, 0.18, 0)); return G;
}
export function cup(sleeve: string, lid: string) {
  const G = new Group(), turned = (p: number[][], m: Material) => mesh(new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 40), m);
  G.add(turned([[0, 0], [0.4, 0], [0.415, 0.02], [0.41, 0.03], [0.56, 1.46], [0.585, 1.47], [0.59, 1.5], [0.575, 1.52]], matte("#fdfaf4", { roughness: 0.65 })));
  G.add(turned([[0.6, 1.47], [0.615, 1.49], [0.615, 1.55], [0.59, 1.58], [0.565, 1.6], [0.55, 1.7], [0.53, 1.72], [0.5, 1.72], [0.49, 1.68], [0.2, 1.67], [0, 1.67]], matte(lid, { roughness: 0.35 })));
  const wrap = sheet(768, 192, (g) => { g.fillStyle = sleeve; g.fillRect(0, 0, 768, 192); mark(g, 192, 96, 112, "#fff", "#fff"); mark(g, 576, 96, 112, "#fff", "#fff"); });
  const s = at(mesh(new CylinderGeometry(0.541, 0.468, 0.72, 40, 1, true), matte("#fff", { map: wrap, roughness: 0.75 })), 0, 0.82, 0); s.rotation.y = Math.PI / 2; G.add(s); return G;
}
export function beanShape() {
  const g = new SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) * 0.68; let z = p.getZ(i) * 0.5; if (z > 0) { const d = y - 0.09 * Math.sin(x * 3.1), e = Math.exp(-(d * d) / 0.006) * clamp(1.15 - Math.abs(x)); z = z * 0.62 - 0.24 * e; } p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}
export function donut() {
  const G = new Group(), g = new TorusGeometry(0.66, 0.355, 28, 72), p = g.attributes.position; G.add(mesh(new TorusGeometry(0.66, 0.33, 20, 56), matte("#c98a4e", { roughness: 0.65 })));
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), low = -0.02 + 0.05 * Math.sin(a * 7) + 0.035 * Math.sin(a * 11 + 1), R = Math.hypot(x, y), e = clamp((z - low + 0.07) / 0.09), k = 0.845 + 0.155 * e * e * (3 - 2 * e); if (e < 1) p.setXYZ(i, (x * (0.66 + (R - 0.66) * k)) / R, (y * (0.66 + (R - 0.66) * k)) / R, z * k); }
  g.computeVertexNormals(); G.add(mesh(g, shiny("#3b1d10", 0.22, 0.9)));
  const s = new CapsuleGeometry(0.022, 0.09, 2, 5), tones = ["#fff4e6", "#ffb98a", "#2f7a5d"];
  const n = 34, rain = new InstancedMesh(s, matte("#fff"), n), o = new Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.399, b = (Math.sin(i * 12.9) * 0.5 + 0.5) * 1.7 + 0.7, r = 0.66 + 0.365 * Math.cos(b); o.position.set(r * Math.cos(a), r * Math.sin(a), 0.365 * Math.sin(b)); o.rotation.set(i, i * 2.1, i * 3.3); o.updateMatrix(); rain.setMatrixAt(i, o.matrix); rain.setColorAt(i, new Color(tones[i % 3])); } G.add(rain);
  return G;
}
export function gift() {
  const G = new Group() as Group & { lid: Group }, paper = shiny(HOT, 0.45, 0.35), silk = matte("#fff4e6", { roughness: 0.4 }), cube = (w: number, h: number, m: Material, b = 0.04) => slab(w, h, w, 0.06, b, m), band = (h: number, d: number, y: number, r: number) => { const q = at(slab(0.3, h, d, 0.06, 0.015, silk), 0, y, 0); q.rotation.y = (r * Math.PI) / 2; return q; };
  G.add(at(cube(1.6, 1.25, paper), 0, 0.625, 0), band(1.255, 1.62, 0.627, 0), band(1.255, 1.62, 0.627, 1)); const dark = at(mesh(new PlaneGeometry(1.46, 1.46), new MeshBasicMaterial({ color: "#5c1a05" }), false), 0, 1.2585, 0); dark.rotation.x = -Math.PI / 2; G.add(dark);
  const lid = new Group(); lid.add(at(cube(1.74, 0.36, paper), 0, 0.18, 0), band(0.366, 1.757, 0.18, 0), band(0.366, 1.757, 0.18, 1));
  const pts = Array.from({ length: 31 }, (_, i) => { const a = (i / 30) * 2 * Math.PI, r = 0.62 * Math.sin(a / 2) ** 0.8, t = (a - Math.PI) * 0.33; return [r * Math.cos(t), r * Math.sin(t) * 1.25]; }), side = (i: number, s: number) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(30, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return new Vector2(pts[i][0] - (y / l) * 0.022 * s, pts[i][1] + (x / l) * 0.022 * s); };
  const g = new ExtrudeGeometry(new Shape([...pts.map((_, i) => side(i, 1)), ...pts.map((_, i) => side(30 - i, -1))]), { depth: 0.3, bevelEnabled: false, steps: 2 }), p = g.attributes.position; g.translate(0, 0, -0.15); for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (0.35 + 0.75 * clamp(Math.hypot(p.getX(i), p.getY(i)) / 0.5)));
  const loop = toCreasedNormals(g, 0.6), bow = new Group(), q = Math.PI / 4; for (const [a, s, t] of [[0, 1, 0.5], [4, 1, 0.5], [2, 0.88, 0.75], [-2, 0.88, 0.75], [1, 0.72, 1], [5, 0.72, 1]]) { const m = mesh(loop, silk); m.scale.setScalar(s); m.rotation.set(0, a * q, t, "YXZ"); bow.add(m); }
  const knot = at(mesh(new SphereGeometry(0.12, 20, 14), silk), 0, 0.06, 0); bow.add(knot); bow.position.y = 0.38; pack(bow); lid.add(bow); pack(lid); lid.position.y = 1.2; pack(G); G.add(lid); G.lid = lid; return G;
}
export function flatCard(draw: (g: Pen) => void, edge: string) {
  const G = new Group(), back = at(plate(2.29, 1.43, 0.125, matte(edge)), 0, 0, -0.0235); back.rotation.y = Math.PI;
  G.add(slab(2.3, 1.44, 0.045, 0.13, 0.012, matte(edge)), at(plate(2.288, 1.428, 0.125, matte("#fff", { map: sheet(640, 400, draw), roughness: 0.45 })), 0, 0, 0.0245), back); return G;
}
export function printer() {
  const G = new Group(), top = at(slab(1.5, 0.9, 0.06, 0.1, 0.02, matte("#323d37", { roughness: 0.4 })), 0, 1.01, -0.18), slot = at(slab(1.26, 0.09, 0.05, 0.03, 0.01, matte("#070908")), 0, 1.02, 0.36); top.rotation.x = slot.rotation.x = -Math.PI / 2;
  G.add(at(slab(1.9, 1, 1.5, 0.16, 0.05, shiny("#26302b", 0.45, 0.3)), 0, 0.5, 0), top, slot, at(mesh(new SphereGeometry(0.03, 12, 8), new MeshBasicMaterial({ color: "#4dff9a" }), false), 0.72, 0.8, 0.752), at(plate(0.3, 0.3, 0.02, new MeshBasicMaterial({ map: sheet(128, 128, (g) => mark(g, 64, 64, 118, "#eef0eb")), transparent: true })), -0.66, 0.76, 0.753)); return G;
}
/** Paper that feeds out of the printer. feed(1.62) is the whole bill. */
export function paper(t: CanvasTexture) {
  const L = 1.72, g = new PlaneGeometry(1.14, L, 1, 40), m = mesh(g, matte("#fff", { map: t, side: DoubleSide, roughness: 0.85 })) as Mesh & { feed: (l: number) => void };
  m.feed = (l) => { const p = g.attributes.position; for (let j = 0; j <= 40; j++) { const s = l - (j / 40) * L, y = s <= 0 ? -0.02 + s * 0.02 : s * (1 - 0.033 * s), z = s <= 0 ? 0 : -0.176 * s * s; for (const i of [0, 1]) p.setXYZ(j * 2 + i, (i - 0.5) * 1.14, y, z); } p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }; return m;
}
export function bag() {
  const G = new Group(), g = new BoxGeometry(1.7, 2.1, 0.8, 1, 8, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < 0.01 && Math.abs(p.getX(i)) > 0.8) p.setX(i, p.getX(i) * (1 - (0.05 * (p.getY(i) + 1.05)) / 2.1));
  const sides = toCreasedNormals(g, 0.5), cutTop = (n: string) => { const a = sides.attributes[n], w = a.itemSize, all = Array.from(a.array); all.splice(192 * w, 12 * w); sides.setAttribute(n, new BufferAttribute(new Float32Array(all), w)); }; for (const n of Object.keys(sides.attributes)) cutTop(n);
  G.add(at(mesh(sides, matte("#d2a878", { roughness: 0.9, side: DoubleSide })), 0, 1.05, 0), at(plate(0.86, 0.86, 0.02, new MeshBasicMaterial({ map: sheet(384, 384, (c) => { mark(c, 192, 154, 192); say(c, "CafeOS", 192, 346, { s: 88, w: 800, ls: -0.05, a: "center" }); }), transparent: true })), 0, 1.38, 0.404));
  for (const z of [0.3, -0.3]) G.add(mesh(new TubeGeometry(new CatmullRomCurve3([[-0.38, 2.02], [-0.36, 2.3], [-0.2, 2.58], [0, 2.65], [0.2, 2.58], [0.36, 2.3], [0.38, 2.02]].map(([x, y]) => new Vector3(x, y, z * (1 + 0.1 * clamp((y - 2.2) * 2))))), 32, 0.026, 8), matte("#a87c4c", { roughness: 0.8 }))); return pack(G);
}
/** The order that flies from the phone to the kitchen screen. */
export function slip() {
  const G = new Group(), face = sheet(192, 242, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 192, 242); g.fillStyle = HOT; g.fillRect(0, 0, 192, 74); g.fillStyle = "#c8cfca"; for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(27, 104 + i * 41, i === 1 ? 96 : 138, 18, 9); g.fill(); } });
  G.add(slab(0.62, 0.78, 0.045, 0.1, 0.012, matte(HOT)), at(plate(0.6, 0.76, 0.09, new MeshBasicMaterial({ map: face })), 0, 0, 0.024)); return G;
}
/** A ring that runs out across the counter from where someone tapped. */
export function ripple() {
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, c: { value: new Color(HOT) } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 v; uniform float k; uniform vec3 c; void main(){ float d = length(v - .5) * 2., e = 1. - pow(1. - k, 3.), a = smoothstep(e - .3, e - .02, d) * (1. - smoothstep(e - .02, e, d)); gl_FragColor = vec4(c, a * (1. - k));\n#include <colorspace_fragment>\n}" });
  const o = new Mesh(new PlaneGeometry(1, 1), m); o.rotation.x = -Math.PI / 2; o.position.y = 0.012; o.visible = false; o.renderOrder = 2; return o;
}
/** A dish card with rounded corners. */
export function tile(t: CanvasTexture) { const G = new Group(); G.add(slab(1.36, 1.72, 0.07, 0.16, 0.02, matte("#ffffff")), at(plate(1.34, 1.7, 0.15, new MeshBasicMaterial({ map: t })), 0, 0, 0.037)); return G; }
export const ball = (c: string) => mesh(new SphereGeometry(1, 40, 28), matte(c, { roughness: 0.8 }));
