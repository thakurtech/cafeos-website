import { BufferAttribute, BufferGeometry, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, Texture } from "three";

/** The files of the small cafe, made by scripts/cafe/make.py: every shape in one packed file, and three pictures that hold the light, one channel for each group of lamps. */
export const FILES = "/cafe/";
export const GROUPS = ["sun", "sky", "street", "dining", "till", "kitchen", "office", "lounge", "terrace"] as const;
export type Group = (typeof GROUPS)[number];
type Block = [at: number, size: number];
type Pack = { p: Block; n: Block; c: Block; i: Block; uv?: Block };
type Head = { paints: string[]; light: Record<Group, number>; glows: [number, number, number, number][]; lamps: Record<string, [number, number, number][]>; parts: Record<string, [number, number]>; room: Pack; props: Pack };
export type Files = { head: Head; room: BufferGeometry; props: BufferGeometry; light: Texture[] };

const picture = async (name: string, small: boolean) => {
  const url = `${FILES}light-${name}.avif`; let image: unknown, turned = false;
  try { const r = await fetch(url); if (!r.ok) throw new Error(`light ${r.status}`); image = await createImageBitmap(await r.blob(), { imageOrientation: "flipY", colorSpaceConversion: "none", premultiplyAlpha: "none", ...(small && { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: "high" as const }) }); }
  catch { const i = new Image(); i.src = url; await i.decode(); image = i; turned = true; } // browsers that can't turn a picture while reading it
  const t = new Texture(image as HTMLImageElement); t.colorSpace = SRGBColorSpace; t.flipY = turned; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
};
/** z is up in the model and towards the visitor here. */
function shape(raw: ArrayBuffer, base: number, k: Pack) {
  const g = new BufferGeometry(), n = k.c[1], d = new Uint16Array(raw, base + k.p[0], n * 3), p = new Float32Array(n * 3), q = [0, 0, 0];
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) q[j] = ((q[j] + d[i * 3 + j]) << 16) >> 16; p[i * 3] = q[0] / 2048; p[i * 3 + 1] = q[2] / 2048; p[i * 3 + 2] = -q[1] / 2048; }
  const m = new Int8Array(raw, base + k.n[0], n * 3), o = new Int8Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = m[i * 3]; o[i * 4 + 1] = m[i * 3 + 2]; o[i * 4 + 2] = -m[i * 3 + 1]; }
  const w = new Uint16Array(raw, base + k.i[0], k.i[1]), ix = new Uint32Array(w.length); let high = 0; for (let i = 0; i < w.length; i++) { ix[i] = high - w[i]; if (!w[i]) high++; }
  g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("normal", new BufferAttribute(o, 4, true)); g.setAttribute("paint", new BufferAttribute(new Uint8Array(raw, base + k.c[0], n), 1)); g.setIndex(new BufferAttribute(ix, 1));
  if (k.uv) { const u = new Uint16Array(raw, base + k.uv[0], n * 2), v = new Uint16Array(n * 2); let a = 0, b = 0; for (let i = 0; i < n; i++) { a = (a + u[i * 2]) & 65535; b = (b + u[i * 2 + 1]) & 65535; v[i * 2] = a; v[i * 2 + 1] = b; } g.setAttribute("spot", new BufferAttribute(v, 2, true)); }
  return g;
}
export async function load(small: boolean): Promise<Files> {
  const bin = async () => { const r = await fetch(`${FILES}cafe.bin.gz`); if (!r.ok || !r.body) throw new Error(`cafe ${r.status}`); const first = r.headers.get("content-encoding"); return new Response(first === "gzip" ? r.body : r.body.pipeThrough(new DecompressionStream("gzip") as unknown as TransformStream<Uint8Array, Uint8Array>)).arrayBuffer(); };
  const [raw, ...light] = await Promise.all([bin(), picture("a", small), picture("b", small), picture("c", small)]), n = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))) as Head, base = 4 + n;
  return { head, light, room: shape(raw, base, head.room), props: shape(raw, base, head.props) };
}
