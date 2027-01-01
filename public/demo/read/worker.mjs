/* Reads a photo of a menu away from the page, so the screen never freezes. The photo never leaves this device. */
import * as ort from "./ort.wasm.min.mjs";
import { readPhoto } from "./engine.mjs";
ort.env.wasm.wasmPaths = { mjs: new URL("./ort-wasm-simd-threaded.mjs", import.meta.url).href };
ort.env.wasm.numThreads = 1;
const at = (f) => new URL(`./${f}`, import.meta.url).href, open = (f) => ort.InferenceSession.create(at(f), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
const ready = fetch("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm", { integrity: "sha384-bQJgW/bZhNOlc9KU45Zu0dyd0EFfNpkOZjfHyH/90dkZQSBBGkFTsAJaabSyYA4Z", credentials: "omit", referrerPolicy: "no-referrer" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(async () => new Response((await fetch(new URL("./ort-wasm-simd-threaded.wasm.gz", import.meta.url))).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()).then((b) => { ort.env.wasm.wasmBinary = b; });
let made;
const engine = () => (made ??= ready.then(() => Promise.all([open("find.onnx"), open("read.onnx"), fetch(at("letters.txt")).then((r) => { if (!r.ok) throw new Error("letters"); return r.text(); })])).then(([find, read, t]) => ({ ort, find, read, words: [...t] })).catch((e) => { made = undefined; throw e; }));
onmessage = async ({ data: { id, photo } }) => {
  try {
    const e = await engine(); if (!photo) return postMessage({ id, ok: true });
    const p = { ...photo, data: new Uint8ClampedArray(photo.data), small: photo.small && { ...photo.small, data: new Uint8ClampedArray(photo.small.data) } };
    const r = await readPhoto(e, p, (line, done, all, turn) => postMessage({ id, line, done, all, turn })); postMessage({ id, ok: true, ...r });
  } catch (e) { postMessage({ id, ok: false, why: String(e).slice(0, 200) }); }
};
