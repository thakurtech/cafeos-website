/* Finds the words in a photo and reads them, on this device. The photo never leaves it.
   The two models are PP-OCRv6 tiny from PaddleOCR (Apache 2.0). This file has no imports, so the tests can run it too. */
const mean = [0.485, 0.456, 0.406], dev = [0.229, 0.224, 0.225];
/** Letters that can be on a menu. The model knows thousands more, and would sometimes see a Chinese one in a smudge. */
const OK = /^[\x20-\x7e₹€£éèêñçàâöüáíóú×°½¼¾–—‘’“”•·…™®]$/;

/** A copy of the picture at another size, each new dot the average of the old ones under it. Blue, green, red, one after another, as the model wants. */
function small(p, W, H) {
  const { data: d, width: w, height: h } = p, out = new Float32Array(3 * W * H), kx = w / W, ky = h / H, mid = new Float32Array(3 * W * h);
  for (let x = 0; x < W; x++) { const a = x * kx, b = Math.min(w, Math.max(a + kx, a + 1)), i0 = Math.floor(a), i1 = Math.min(w - 1, Math.ceil(b) - 1);
    for (let i = i0; i <= i1; i++) { const k = (Math.min(b, i + 1) - Math.max(a, i)) / (b - a); if (k <= 0) continue; for (let y = 0; y < h; y++) { const q = (y * w + i) * 4, o = (y * W + x) * 3; mid[o] += d[q + 2] * k; mid[o + 1] += d[q + 1] * k; mid[o + 2] += d[q] * k; } } }
  for (let y = 0; y < H; y++) { const a = y * ky, b = Math.min(h, Math.max(a + ky, a + 1)), j0 = Math.floor(a), j1 = Math.min(h - 1, Math.ceil(b) - 1);
    for (let j = j0; j <= j1; j++) { const k = (Math.min(b, j + 1) - Math.max(a, j)) / (b - a); if (k <= 0) continue; for (let x = 0; x < W; x++) { const q = (j * W + x) * 3, o = y * W + x; out[o] += mid[q] * k; out[W * H + o] += mid[q + 1] * k; out[2 * W * H + o] += mid[q + 2] * k; } } }
  for (let c = 0; c < 3; c++) for (let i = 0, o = c * W * H; i < W * H; i++) out[o + i] = (out[o + i] / 255 - mean[c]) / dev[c];
  return out;
}

/** The smallest turned box around some points: middle, half sizes and angle. */
function boxOf(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const s = []; for (const q of l) { while (s.length > 1 && turn(s[s.length - 2], s[s.length - 1], q) <= 0) s.pop(); s.push(q); } s.pop(); return s; };
  const hull = [...half(pts), ...half([...pts].reverse())]; let best = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of hull) { const u = x * c + y * s, v = y * c - x * s; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    const area = (x1 - x0) * (y1 - y0); if (!best || area < best.area) { const u = (x0 + x1) / 2, v = (y0 + y1) / 2; best = { area, x: u * c - v * s, y: u * s + v * c, w: x1 - x0, h: y1 - y0, t }; }
  }
  if (!best) return null; let { t, w, h } = best; while (t > Math.PI / 4) { t -= Math.PI / 2; [w, h] = [h, w]; } while (t <= -Math.PI / 4) { t += Math.PI / 2; [w, h] = [h, w]; } return { ...best, t, w, h };
}

/** Where there are words: the model's picture of "ink here" is cut into islands, and each gets a box. */
function boxes(m, W, H, { on, sure, grow }) {
  const seen = new Uint8Array(W * H), out = [], stack = new Int32Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || m[s] <= on) continue; let n = 0, sum = 0, count = 0; stack[n++] = s; seen[s] = 1; const lo = new Map(), hi = new Map();
    while (n) { const q = stack[--n], x = q % W, y = (q - x) / W; sum += m[q]; count++; if (!(lo.get(y) <= x)) lo.set(y, x); if (!(hi.get(y) >= x)) hi.set(y, x);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; if (!seen[k] && m[k] > on) { seen[k] = 1; stack[n++] = k; } } }
    if (count < 10 || sum / count < sure) continue;
    const pts = []; for (const [y, x] of lo) pts.push([x, y], [x, y + 1]); for (const [y, x] of hi) pts.push([x + 1, y], [x + 1, y + 1]); const b = boxOf(pts); if (!b || Math.min(b.w, b.h) < 2) continue;
    const d = (b.w * b.h * grow) / (2 * (b.w + b.h)); out.push({ ...b, w: b.w + 2 * d, h: b.h + 2 * d, sure: sum / count });
  }
  return out;
}

/** One line, straightened and 48 dots tall. */
function strip(p, b, max = 2400) {
  const H = 48, W = Math.max(24, Math.min(max, Math.round((H * b.w) / b.h))), out = new Float32Array(3 * H * W), { data: d, width: w, height: h } = p, c = Math.cos(b.t), s = Math.sin(b.t), sx = b.w / W, sy = b.h / H, many = Math.min(3, Math.max(1, Math.round(Math.max(sx, sy))));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let B = 0, G = 0, R = 0;
    for (let j = 0; j < many; j++) for (let i = 0; i < many; i++) {
      const u = (x + (i + 0.5) / many) * sx - b.w / 2, v = (y + (j + 0.5) / many) * sy - b.h / 2, X = Math.max(0, Math.min(w - 1.001, b.x + u * c - v * s - 0.5)), Y = Math.max(0, Math.min(h - 1.001, b.y + u * s + v * c - 0.5)), x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, q = (y0 * w + x0) * 4, r = q + w * 4, k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy;
      R += d[q] * k0 + d[q + 4] * k1 + d[r] * k2 + d[r + 4] * k3; G += d[q + 1] * k0 + d[q + 5] * k1 + d[r + 1] * k2 + d[r + 5] * k3; B += d[q + 2] * k0 + d[q + 6] * k1 + d[r + 2] * k2 + d[r + 6] * k3;
    }
    const o = y * W + x, k = 1 / (many * many * 127.5); out[o] = B * k - 1; out[H * W + o] = G * k - 1; out[2 * H * W + o] = R * k - 1;
  }
  return { data: out, W, H };
}

/** What the model says for each thin slice, turned into letters. Each keeps its place, so columns of prices can be told apart. */
function letters(m, T, C, words, allowed) {
  const rupee = words.indexOf("₹") + 1, digits = [..."0123456789"].map((d) => words.indexOf(d) + 1); let was = 0, text = "", at = [], sum = 0, n = 0, money = [], other = [], each = [];
  for (let t = 0; t < T; t++) { let best = 0, top = m[t * C]; for (const c of allowed) { const v = m[t * C + c]; if (v > top) { top = v; best = c; } } const r = rupee ? m[t * C + rupee] : 0; if (best && best !== was) { text += words[best - 1]; at.push((t + 0.5) / T); sum += top; n++; money.push(r); other.push(0); each.push(top); } else if (best) { if (r > money[n - 1]) money[n - 1] = r; if (top > each[n - 1]) each[n - 1] = top; }
    if (best && digits.includes(best)) for (const d of digits) if (d !== best && m[t * C + d] > other[n - 1]) other[n - 1] = m[t * C + d]; was = best; }
  return { text, at, sure: n ? sum / n : 0, money, other, each }; // money: how much each letter could have been a rupee sign. other: how much a digit could have been another one. each: how sure it was of each letter
}

/** The picture, turned to the right by so many quarters. */
function turned(p, q) {
  if (!q) return p; const { width: w, height: h } = p, from = new Uint32Array(p.data.buffer, p.data.byteOffset, w * h), W = q % 2 ? h : w, H = q % 2 ? w : h, to = new Uint32Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) to[q === 1 ? x * W + h - 1 - y : q === 2 ? w * h - 1 - i : (w - 1 - x) * W + y] = from[i];
  return { data: new Uint8ClampedArray(to.buffer), width: W, height: H };
}

export const settings = { side: 1280, on: 0.3, sure: 0.5, grow: 1.5 };
/** ort: ONNX Runtime. find, read: the two models, opened. words: the letters the second one knows. p: {data, width, height}, and if there is one, p.small: the same picture at the size to look at.
    tell(line, done, all, turn) is called after each line. Gives back the lines, and how many quarter turns to the right make the photo upright. */
export async function readPhoto({ ort, find, read, words }, p, tell = () => {}, set = settings) {
  const allowed = []; words.forEach((c, i) => { if (OK.test(c)) allowed.push(i + 1); });
  const look = async (p) => {
    const k = Math.min(1, set.side / Math.max(p.width, p.height)), near = (n) => Math.max(32, Math.round(n / 32) * 32), s = p.small ?? p, W = near(p.width * k), H = near(p.height * k), sx = p.width / W, sy = p.height / H;
    const ink = (await find.run({ [find.inputNames[0]]: new ort.Tensor("float32", small(s, W, H), [1, 3, H, W]) }))[find.outputNames[0]].data; return boxes(ink, W, H, set).map((b) => ({ ...b, x: b.x * sx, y: b.y * sy, w: b.w * sx, h: b.h * sy }));
  }, one = async (b) => { const s = strip(p, b), o = (await read.run({ [read.inputNames[0]]: new ort.Tensor("float32", s.data, [1, 3, s.H, s.W]) }))[read.outputNames[0]]; return letters(o.data, o.dims[1], o.dims[2], words, allowed); };
  let found = await look(p), turn = 0;
  // Which way up is the page? A few long lines are read both ways. If it isn't upright, the picture is turned and looked at again.
  const far = (b) => Math.max(b.w, b.h) / Math.min(b.w, b.h), long = found.filter((b) => far(b) > 2.5).sort((a, b) => far(b) - far(a)), lying = long.filter((b) => b.h > b.w).length > long.length * 0.6, few = long.slice(0, 9).filter((_, i) => i % 2 === 0), Q = Math.PI / 2;
  const clear = async (q) => { let n = 0; for (const b of few) n += (await one(q === 0 ? b : q === 2 ? { ...b, t: b.t + 2 * Q } : { ...b, t: b.t + (q === 3 ? Q : -Q), w: b.h, h: b.w })).sure; return few.length ? n / few.length : 1; };
  if (lying) turn = (await clear(3)) >= (await clear(1)) ? 3 : 1; else { const up = await clear(0); if (up < 0.85 && (await clear(2)) > up + 0.05) turn = 2; }
  if (turn) { const s = p.small; p = turned(p, turn); if (s) p.small = turned(s, turn); found = await look(p); }
  found.sort((a, b) => a.y - b.y || a.x - b.x); const lines = []; tell(null, 0, found.length, turn);
  for (const [i, b] of found.entries()) { const r = await one(b), line = { ...r, x: b.x, y: b.y, w: b.w, h: b.h, t: b.t }; if (r.text.trim()) lines.push(line); tell(line, i + 1, found.length, turn); }
  return { lines, turn, width: p.width, height: p.height };
}
