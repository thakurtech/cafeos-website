import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, NormalBlending, PlaneGeometry, Scene, ShaderMaterial, Vector3, type Blending, type IUniform } from "three";
import { GROUPS, type Files, type Group } from "./load";

/* How the small cafe is painted. The light of the room was worked out once (scripts/cafe) and only has to be mixed here, so it is cheap for a phone. */

type Dress = { main: string; deep: string; mid: string };
const PAINTS: Record<string, string> = { wall: "#f4ece0", wood: "#c98f58", dark: "#8a5630", steel: "#ccd3d1", ink: "#232b28", leaf: "#2f7a4b", lime: "#78a95c", pot: "#c4683f", paper: "#fffdf8", tile: "#f7f0e3", grout: "#ddcfbb", cream: "#f3dfba", coffee: "#5a3420", pink: "#f0a3b2", sun: "#ffbf42", street: "#7f8884", path: "#cfc9bd", bulb: "#ffe7b0", screen: "#ffffff", red: "#cf3a2a", blue: "#5b8fc7", neon: "#ffd2b4", glass: "#a9cbd8" };
const GLOSS: Record<string, number> = { steel: 1, main: 0.42, deep: 0.4, ink: 0.5, paper: 0.22, wood: 0.22, dark: 0.2, glass: 1, tile: 0.35, leaf: 0.22, lime: 0.2, pink: 0.35, sun: 0.4 };
/** People: skin, hair, top, legs. The first is Anna, in the clothes of her drawing; then the staff, the owner and the guests. */
const PEOPLE = [["#e8b08a", "#2b1b16", "#f3e8d8", "#4a4038"], ["#c98a5e", "#1c1512", "#fbf6ec", "#2d3a40"], ["#8d5a3b", "#17110f", "#fbf6ec", "#3a3f3a"], ["#d79a70", "#1a1412", "#3a5f8a", "#26323c"], ["#e2a57c", "#3a2218", "#f2c14e", "#4b5a6a"], ["#b77a50", "#15100e", "#6fa08a", "#2f3a45"], ["#edbd98", "#6a3c22", "#e58a8f", "#5a4a63"], ["#a8683f", "#120e0c", "#f6efe2", "#8a4b32"], ["#d79a70", "#241712", "#7d8fc9", "#39424e"], ["#c98a5e", "#0f0c0b", "#e9a15b", "#31403a"], ["#e8b08a", "#8f8f8f", "#86a86a", "#4e4438"], ["#99603c", "#1a1310", "#d9d3c4", "#7a3f4f"]];

const lit = /* glsl */ `
vec3 soft(vec3 c){ vec3 t = max(c - .62, 0.); return min(c, .62) + .38 * (1. - exp(-t / .38)); }
float shine(vec3 n, vec3 v, float g){ float f = pow(1. - clamp(dot(n, v), 0., 1.), 4.); vec3 r = reflect(-v, n); float w = smoothstep(.62, .97, dot(r, normalize(vec3(-.45, .62, .64)))) * .55 + smoothstep(.9, .99, dot(r, normalize(vec3(.7, .5, .5)))) * .3; return (f * .34 + w * .5) * g; }`;
const zone = /* glsl */ `int zone(vec3 p){ return p.y > 6.9 ? 8 : p.y > 3.95 ? (p.x < -.2 ? 6 : 7) : (p.z > .02 || abs(p.x) > 5.3) ? 2 : p.x < 1.05 ? 3 : p.x < 3. ? 4 : 5; }`;

export function kit(files: Files, scene: Scene) {
  const { head } = files, N = head.paints.length, slot = head.paints.indexOf("skin"), C = (h: string) => new Color(h);
  const now = head.paints.map((n) => C(PAINTS[n] ?? "#ffffff")), to = now.map((c) => c.clone()), brand = (["main", "deep", "pale"] as const).map((n) => head.paints.indexOf(n));
  const lamp = GROUPS.map(() => 0), shared: Record<string, IUniform> = {
    paints: { value: now }, gloss: { value: head.paints.map((n) => GLOSS[n] ?? 0) }, glow: { value: head.paints.map((n) => ({ bulb: 1.7, neon: 1.5, screen: 0.75, glass: 0 })[n] ?? 0) }, light: { value: GROUPS.map(() => new Color(0)) }, lamp: { value: lamp }, who: { value: PEOPLE.flat().map(C) },
    a: { value: files.light[0] }, b: { value: files.light[1] }, c: { value: files.light[2] },
  };
  const defs = `#define N ${N}\n#define SLOT ${slot}\n#define WHO ${PEOPLE.length * 4}\n`;
  const room = new Mesh(files.room, new ShaderMaterial({ uniforms: shared, vertexShader: `${defs}${zone}
attribute float paint; attribute vec2 spot; uniform vec3 paints[N]; uniform float gloss[N], glow[N], lamp[9]; varying vec2 u; varying vec3 k, n, v; varying float g, e;
void main(){ int i = int(paint + .5); k = paints[i]; g = gloss[i]; e = glow[i] * min(lamp[zone(position)], 1.15); u = spot; n = normal; v = cameraPosition - position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `${lit}
uniform sampler2D a, b, c; uniform vec3 light[9]; varying vec2 u; varying vec3 k, n, v; varying float g, e;
void main(){ vec3 x = texture2D(a, u).rgb, y = texture2D(b, u).rgb, z = texture2D(c, u).rgb; vec3 l = light[0] * x.r + light[1] * x.g + light[2] * x.b + light[3] * y.r + light[4] * y.g + light[5] * y.b + light[6] * z.r + light[7] * z.g + light[8] * z.b;
float s = shine(normalize(n), normalize(v), g); gl_FragColor = vec4(soft(k * l + s * l * .55 + k * e), 1.);\n#include <colorspace_fragment>\n}` }));
  room.frustumCulled = false; room.matrixAutoUpdate = false; scene.add(room);

  // ---- things that move, drawn many at a time
  const clay = new ShaderMaterial({ uniforms: shared, vertexShader: `${defs}
attribute float paint; attribute vec4 lit; uniform vec3 paints[N], who[WHO]; uniform float gloss[N], glow[N]; varying vec3 k, n, v, l; varying float g, e, y;
void main(){ int i = int(paint + .5), w = int(lit.w + .5) * 4; k = i >= SLOT ? who[w + i - SLOT] : paints[i]; g = i >= SLOT ? .12 : gloss[i]; e = glow[i]; l = lit.rgb; vec4 p = instanceMatrix * vec4(position, 1.); y = position.y; n = mat3(instanceMatrix) * normal; v = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `${lit}
varying vec3 k, n, v, l; varying float g, e, y;
void main(){ vec3 m = normalize(n), w = normalize(v); float h = m.y * .5 + .5, s = dot(m, normalize(vec3(-.42, .5, .76))) * .5 + .5; float d = (.3 + .32 * h + .62 * s * s) * mix(.74, 1., smoothstep(0., .4, y)); gl_FragColor = vec4(soft(k * l * d + shine(m, w, g) * l * .5 + k * e * .9), 1.);\n#include <colorspace_fragment>\n}` });
  type Part = { mesh: InstancedMesh; lit: InstancedBufferAttribute; n: number }; const parts: Record<string, Part> = {}, MAX = 64;
  for (const [name, [start, count]] of Object.entries(head.parts)) {
    const g = new BufferGeometry(); for (const k of ["position", "normal", "paint"]) g.setAttribute(k, files.props.getAttribute(k) as BufferAttribute); g.setIndex(files.props.getIndex()); g.setDrawRange(start, count); const size = name === "coin" ? 140 : MAX, l = new InstancedBufferAttribute(new Float32Array(size * 4), 4); l.setUsage(DynamicDrawUsage); g.setAttribute("lit", l);
    const mesh = new InstancedMesh(g, clay, size); mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh); parts[name] = { mesh, lit: l, n: 0 };
  }

  // ---- small pictures that float: money, hearts, notes, steam, paper, and the soft light around a bulb
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 128; const x = cv.getContext("2d")!, cell = (i: number, f: () => void) => { x.save(); x.translate(i * 128 + 64, 64); f(); x.restore(); }, soft = (r: number, a: string, b: string) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
  x.textAlign = "center"; x.textBaseline = "middle"; const font = getComputedStyle(document.body).fontFamily;
  cell(0, () => { x.fillStyle = "#1f7a4d"; x.beginPath(); x.arc(0, 0, 56, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = `800 72px ${font}`; x.fillText("₹", 0, 5); }); cell(1, () => { x.fillStyle = "#fff"; x.scale(1.02, 1.02); x.beginPath(); x.moveTo(0, 44); x.bezierCurveTo(-74, -8, -46, -58, 0, -22); x.bezierCurveTo(46, -58, 74, -8, 0, 44); x.fill(); });
  cell(2, () => { x.fillStyle = "#fff"; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 23 : 52, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }); cell(3, () => { x.fillStyle = "#fff"; x.beginPath(); x.ellipse(-20, 34, 21, 16, -0.3, 0, 7); x.ellipse(32, 24, 21, 16, -0.3, 0, 7); x.fill(); x.fillRect(-6, -44, 9, 78); x.fillRect(45, -54, 9, 78); x.beginPath(); x.moveTo(-6, -44); x.lineTo(54, -56); x.lineTo(54, -32); x.lineTo(-6, -20); x.fill(); });
  cell(4, () => soft(60, "rgba(255,255,255,.75)", "rgba(255,255,255,0)")); cell(5, () => { x.fillStyle = "#fff"; x.fillRect(-30, -44, 60, 88); }); cell(6, () => { soft(62, "rgba(255,255,255,.62)", "rgba(255,255,255,0)"); soft(22, "rgba(255,255,255,.9)", "rgba(255,255,255,0)"); }); cell(7, () => soft(62, "rgba(0,0,0,.62)", "rgba(0,0,0,0)"));
  const tex = new CanvasTexture(cv); tex.anisotropy = 4;
  const sprites = (max: number, flat: boolean, blending: Blending) => {
    const g = new PlaneGeometry(1, 1), at = new InstancedBufferAttribute(new Float32Array(max * 4), 4), look = new InstancedBufferAttribute(new Float32Array(max * 4), 4), turn = new InstancedBufferAttribute(new Float32Array(max * 2), 2); [at, look, turn].forEach((q) => q.setUsage(DynamicDrawUsage)); g.setAttribute("at", at); g.setAttribute("look", look); g.setAttribute("turn", turn);
    const m = new InstancedMesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { t: { value: tex } }, vertexShader: `attribute vec4 at, look; attribute vec2 turn; varying vec2 u; varying vec4 k; void main(){ u = vec2((uv.x + turn.x) / 8., uv.y); k = look; float s = sin(turn.y), c = cos(turn.y); vec2 q = mat2(c, s, -s, c) * position.xy * at.w; ${flat ? "gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + vec3(q.x, 0., q.y), 1.);" : "vec4 p = viewMatrix * vec4(at.xyz, 1.); p.xy += q; gl_Position = projectionMatrix * p;"} }`, fragmentShader: `uniform sampler2D t; varying vec2 u; varying vec4 k; void main(){ vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb * k.rgb, c.a * k.a); }` }), max);
    m.frustumCulled = false; m.count = 0; m.renderOrder = flat ? 1 : blending === AdditiveBlending ? 3 : 4; scene.add(m); let n = 0;
    return { put: (p: Vector3, size: number, pic: number, color: Color, alpha: number, spin = 0) => { if (n >= max) return; at.setXYZW(n, p.x, p.y, p.z, size); look.setXYZW(n, color.r, color.g, color.b, alpha); turn.setXY(n, pic, spin); n++; }, done: () => { m.count = n; m.visible = n > 0; [at, look, turn].forEach((q) => { q.needsUpdate = true; }); n = 0; } };
  };
  const shade = sprites(48, true, NormalBlending), halo = sprites(110, false, AdditiveBlending), bits = sprites(150, false, NormalBlending);

  const tint: Record<Group, Color> = { sun: C("#ffb877"), sky: C("#7f97e8"), street: C("#ffbd7a"), dining: C("#ffc487"), till: C("#ffcb92"), kitchen: C("#ffe3bf"), office: C("#ffd09a"), lounge: C("#ffb98a"), terrace: C("#ffc78a") };
  const spots = head.glows.map(([a, b, c, r]) => ({ p: new Vector3(a, c, -b), r, g: ((): number => { const y = c, X = a, z = -b; return y > 6.9 ? 8 : y > 3.95 ? (X < -0.2 ? 6 : 7) : z > 0.02 || Math.abs(X) > 5.3 ? 2 : X < 1.05 ? 3 : X < 3 ? 4 : 5; })() })), warm = C("#ffb765"), tmp = new Color();
  const base = new Color();
  return {
    room, parts, shade, halo, bits, lamp, tint, tex,
    /** Its light at a place, for things that move. */
    at(p: Vector3, out: Color) { const g = p.y > 6.9 ? 8 : p.y > 3.95 ? (p.x < -0.2 ? 6 : 7) : p.z > 0.1 || Math.abs(p.x) > 5.4 ? 2 : p.x < 1.05 ? 3 : p.x < 3 ? 4 : 5; out.copy(tint[GROUPS[g]]).multiplyScalar(lamp[g] * (g === 2 ? 0.62 : 0.92)); out.add(base.copy(tint.sun).multiplyScalar(lamp[0] * (g === 2 || g === 8 ? 0.95 : 0.45))).add(base.copy(tint.sky).multiplyScalar(lamp[1] * (g === 2 || g === 8 ? 0.62 : 0.3))); return out; },
    draw(name: string, m: Matrix4, l: Color, who = 0) { const p = parts[name]; if (!p || p.n >= p.mesh.instanceMatrix.count) return; p.mesh.setMatrixAt(p.n, m); p.lit.setXYZW(p.n, l.r, l.g, l.b, who); p.n++; },
    wear(c: Dress, at1 = false) { [c.main, c.deep, c.mid].forEach((h, i) => to[brand[i]].set(h)); if (at1) brand.forEach((i) => now[i].copy(to[i])); },
    /** Mixes the colours and the lamps, and sends what was drawn. */
    show(k: number) {
      brand.forEach((i) => now[i].lerp(to[i], k)); GROUPS.forEach((g, i) => (shared.light.value[i] as Color).copy(tint[g]).multiplyScalar(head.light[g] * lamp[i])); for (const s of spots) { const v = lamp[s.g]; if (v > 0.03) halo.put(s.p, (0.5 + s.r * 7) * (0.7 + 0.3 * Math.min(v, 1.2)), 6, tmp.copy(warm), Math.min(0.62, v * 0.5)); }
      for (const p of Object.values(parts)) { p.mesh.count = p.n; p.mesh.visible = p.n > 0; if (p.n) { p.mesh.instanceMatrix.needsUpdate = true; p.lit.needsUpdate = true; } p.n = 0; } shade.done(); halo.done(); bits.done();
    },
    free() { files.room.dispose(); files.props.dispose(); files.light.forEach((t) => { (t.image as unknown as ImageBitmap | null)?.close?.(); t.dispose(); }); tex.dispose(); scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as ShaderMaterial).dispose(); } }); },
  };
}
export type Kit = ReturnType<typeof kit>;
