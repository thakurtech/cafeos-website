import { encode } from "uqr";

/** Everything painted flat onto the 3D objects: app screens, the bill, cards. Plain canvas drawing. */
export type Pen = CanvasRenderingContext2D;
export const INK = "#141a17", HOT = "#d9430f", GREEN = "#14392d", SOFT = "#5b655f";
/** Keep in step with components/pocket.tsx: name, main, deep, page. */
export const PAINTS = [["Orange", "#d2400d", "#a93209", "#f6ede8"], ["Blue", "#2453a6", "#193d7d", "#eaeff7"], ["Green", "#1f6b45", "#154d31", "#eaf1ec"], ["Plum", "#85305f", "#632246", "#f4ecf1"]] as const;
const DISHES = ["cold", "cappuccino", "toast", "bun", "chai", "sandwich"] as const;
const photos = new Map<string, HTMLImageElement>();

export async function loadPictures() {
  await Promise.all(DISHES.map(async (n) => { const i = new Image(); i.src = `/food/${n}.webp`; await i.decode(); photos.set(n, i); }));
  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Rethink Sans Variable"`, "A")));
}

type Look = { s: number; w?: number; c?: string; a?: CanvasTextAlign; ls?: number };
export function say(g: Pen, text: string, x: number, y: number, { s, w = 700, c = INK, a = "left", ls = -0.03 }: Look) {
  g.font = `${w} ${s}px "Rethink Sans Variable", system-ui, sans-serif`;
  g.letterSpacing = `${(ls * s).toFixed(2)}px`; g.textAlign = a; g.fillStyle = c; g.fillText(text, x, y);
}
export const box = (g: Pen, x: number, y: number, w: number, h: number, r: number | number[], c: string | CanvasGradient) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
const dot = (g: Pen, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ring = (g: Pen, x: number, y: number, r: number, c: string, w: number, dash = false) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash ? [w * 2.6, w * 2.2] : []); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]); };
function photo(g: Pen, name: string, x: number, y: number, w: number, h: number, r: number, zoom = 1.1) {
  const i = photos.get(name); if (!i) return;
  const s = Math.max(w, h) * zoom;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.imageSmoothingQuality = "high"; g.drawImage(i, x + (w - s) / 2, y + (h - s) / 2, s, s); g.restore();
}
export function mark(g: Pen, x: number, y: number, s: number, c = INK, bean = HOT) {
  g.save(); g.translate(x, y); g.scale(s / 64, s / 64); g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 22.8, -0.63, 0.63, true); g.stroke(); dot(g, 0, 0, 9.5, bean); g.restore();
}
function cup(g: Pen, x: number, y: number, s: number, c: string) {
  g.save(); g.translate(x, y); g.scale(s / 64, s / 64); g.fillStyle = g.strokeStyle = c;
  g.beginPath(); g.moveTo(-22, -14); g.lineTo(14, -14); g.lineTo(14, 2); g.bezierCurveTo(14, 16, 6, 22, -4, 22); g.bezierCurveTo(-14, 22, -22, 16, -22, 2); g.fill();
  g.lineWidth = 6; g.beginPath(); g.arc(14, -1, 9, -1.5, 1.6); g.stroke(); g.restore();
}

/** The cafe's own app. 554 by 1194. */
export function appScreen(g: Pen, paint: number) {
  const [, main, deep, page] = PAINTS[paint], W = 554, H = 1194;
  g.fillStyle = page; g.fillRect(0, 0, W, H);
  const top = g.createLinearGradient(0, 0, 0, 510); top.addColorStop(0, main); top.addColorStop(1, deep);
  box(g, 0, 0, W, 514, [0, 0, 46, 46], top);
  say(g, "8:30", 56, 60, { s: 27, c: "#fff" }); box(g, W - 100, 41, 42, 20, 6, "#fff"); dot(g, W / 2, 48, 14, "#050706");
  say(g, "Your cafe", 40, 132, { s: 30, c: "rgb(255 255 255 / 0.85)" }); say(g, "Good morning,", 40, 202, { s: 57, w: 800, c: "#fff" }); say(g, "Kabir.", 40, 260, { s: 57, w: 800, c: "#fff" });
  box(g, 32, 306, W - 64, 168, 30, "rgb(255 255 255 / 0.15)"); say(g, "A brownie, on us", 58, 354, { s: 28, c: "#fff" }); say(g, "4 of 6", W - 58, 354, { s: 26, w: 600, c: "#fff", a: "right" });
  for (let i = 0; i < 6; i++) { const x = 88 + i * 75.6; if (i < 4) { dot(g, x, 418, 28, "#fff"); cup(g, x + 2, 416, 44, main); } else ring(g, x, 418, 27, "rgb(255 255 255 / 0.6)", 3, true); }
  say(g, "The usual?", 40, 580, { s: 39, w: 800 }); box(g, 32, 604, W - 64, 150, 30, "#fff"); photo(g, "cold", 44, 616, 126, 126, 22);
  say(g, "Cold coffee,", 190, 668, { s: 29 }); say(g, "bun maska", 190, 702, { s: 29 }); box(g, W - 164, 646, 112, 66, 33, main); say(g, "₹230", W - 108, 689, { s: 28, c: "#fff", a: "center" });
  ([["cappuccino", "Cappuccino"], ["toast", "Cheese toast"], ["bun", "Bun maska"], ["chai", "Masala chai"]] as const).forEach(([p, n], i) => { const x = 32 + (i % 2) * 252, y = 778 + (i > 1 ? 220 : 0); box(g, x, y, 238, 204, 28, "#fff"); photo(g, p, x + 9, y + 9, 220, 132, 21, 1); say(g, n, x + 18, y + 178, { s: 24, w: 800 }); });
  box(g, W / 2 - 168, H - 116, 336, 78, 39, "#fff"); box(g, W / 2 - 161, H - 109, 158, 64, 32, main); say(g, "Menu", W / 2 - 82, H - 68, { s: 27, a: "center", c: "#fff" }); say(g, "Wallet", W / 2 + 82, H - 68, { s: 27, a: "center" });
}

type Ticket = { n: number; from: string; ago: string; lines: string[] };
const waiting: Ticket[] = [{ n: 23, from: "Table 2", ago: "2 min", lines: ["Masala chai", "Cheese toast"] }, { n: 22, from: "Pickup", ago: "4 min", lines: ["Cappuccino", "Banana bread"] }, { n: 21, from: "Table 7", ago: "6 min", lines: ["Filter coffee", "Sandwich"] }];
function ticket(g: Pen, x: number, t: Ticket, hot = false) {
  const y = 128, w = 286, c = hot ? INK : "#d9e0db", dim = hot ? SOFT : "#8c9a93";
  box(g, x, y, w, 380, 21, hot ? "#fff" : "#26322d"); if (hot) box(g, x, y, w, 92, [21, 21, 0, 0], HOT);
  say(g, String(t.n), x + 20, y + 64, { s: 54, w: 800, c: hot ? "#fff" : c }); say(g, t.from, x + w - 20, y + 43, { s: 23, a: "right", c: hot ? "#fff" : c }); say(g, t.ago, x + w - 20, y + 71, { s: 20, w: 600, a: "right", c: hot ? "#fff" : dim });
  t.lines.forEach((l, i) => { say(g, "1", x + 20, y + 142 + i * 62, { s: 29, w: 800, c: hot ? HOT : dim }); say(g, l, x + 52, y + 142 + i * 62, { s: 29, c }); });
  box(g, x + 20, y + 298, w - 40, 60, 30, hot ? INK : "#33423b"); say(g, hot ? "Start" : "Ready", x + w / 2, y + 337, { s: 26, a: "center", c: "#fff" });
}
/** The kitchen screen. 1004 by 656. k runs 0 to 1 as orders come in, n is how many have. */
export function kitchen(g: Pen, k: number, lines: string[]) {
  g.fillStyle = "#141d19"; g.fillRect(0, 0, 1004, 656); say(g, "Kitchen", 42, 82, { s: 46, w: 800, c: "#fff" }); say(g, "8:30", 962, 80, { s: 33, w: 600, c: "#8c9a93", a: "right" });
  const all: Ticket[] = [{ n: 24, from: "Table 4", ago: "Just now", lines }, ...waiting], slide = (1 - (1 - k) ** 3) * 316;
  all.slice(0, 4).forEach((t, i) => { const x = 42 + (i - 1) * 316 + slide; if (x < 1004 && x > -290) { g.globalAlpha = i ? 1 : k; ticket(g, x, t, i === 0); g.globalAlpha = 1; } });
  say(g, `${waiting.length + (k > 0.5 ? 1 : 0)} orders waiting`, 42, 614, { s: 26, w: 600, c: "#8c9a93" });
}

/** The printed bill. 520 by 785. */
export function bill(g: Pen, lines: [string, number][], total: number) {
  const W = 520; g.fillStyle = "#fffefb"; g.fillRect(0, 0, W, 785);
  const line = (y: number) => { g.strokeStyle = "#a9b0aa"; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); g.setLineDash([]); };
  say(g, "Your cafe", W / 2, 100, { s: 62, w: 800, a: "center" }); say(g, "Bill 24, Table 4", W / 2, 152, { s: 32, w: 600, a: "center", c: SOFT }); line(196);
  const gap = lines.length > 2 ? 48 : 62, s = lines.length > 2 ? 35 : 40; lines.forEach(([a, b], i) => { say(g, a, 44, (lines.length > 2 ? 246 : 262) + i * gap, { s }); say(g, `₹${b}`, W - 44, (lines.length > 2 ? 246 : 262) + i * gap, { s, a: "right" }); }); line(366);
  say(g, "Paid", 44, 450, { s: 62, w: 800 }); say(g, `₹${total}`, W - 44, 450, { s: 62, w: 800, a: "right" }); say(g, `Includes GST ₹${((total * 5) / 105).toFixed(2)}`, 44, 506, { s: 31, w: 600, c: SOFT });
  box(g, 44, 548, 232, 62, 31, "#1f6b45"); say(g, "Paid by UPI", 160, 590, { s: 32, a: "center", c: "#fff" }); say(g, "Thank you, Kabir", W / 2, 692, { s: 34, w: 600, a: "center", c: SOFT });
}

function code(g: Pen, link: string, x: number, y: number, s: number) { const { size, data } = encode(link, { border: 0, ecc: "M" }), q = s / size; g.fillStyle = INK; data.forEach((row, b) => row.forEach((on, a) => { if (on) g.fillRect(Math.floor(x + a * q), Math.floor(y + b * q), Math.ceil(q), Math.ceil(q)); })); }
/** What the table card says. The code is real: it opens the guest demo. 512 by 688. */
export function tableCard(g: Pen, link: string) {
  g.fillStyle = "#fffdf9"; g.fillRect(0, 0, 512, 688); say(g, "Your cafe", 256, 84, { s: 53, w: 800, a: "center" }); code(g, link, 74, 126, 364);
  say(g, "Scan to order", 256, 574, { s: 47, w: 800, a: "center", c: HOT }); say(g, "Table 4", 256, 630, { s: 33, w: 600, a: "center", c: SOFT });
}
/** Paints something once and keeps it, so an animation only has to copy it. */
export function keep(draw: (g: Pen) => void, w = 554, h = 1194) { let c: HTMLCanvasElement | null = null; return (g: Pen) => { if (!c) { c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); } g.drawImage(c, 0, 0); }; }
/** The phone looking at that card. */
export function camera(g: Pen, link: string) {
  const b = g.createLinearGradient(0, 0, 0, 1194); b.addColorStop(0, "#cfd6cd"); b.addColorStop(0.6, "#dfe2d8"); b.addColorStop(0.62, "#c59a6e"); b.addColorStop(1, "#a97a4e"); g.fillStyle = b; g.fillRect(0, 0, 554, 1194);
  box(g, 102, 276, 350, 470, 24, "#fff"); say(g, "Your cafe", 277, 336, { s: 38, w: 800, a: "center" }); code(g, link, 152, 366, 250); say(g, "Scan to order", 277, 690, { s: 34, w: 800, a: "center", c: HOT });
}
/** The four corners closing in on the code. k runs 0 to 1. */
export function corners(g: Pen, k: number) {
  const h = 200 - 56 * k, y = 491; g.strokeStyle = k > 0.75 ? HOT : "#fff"; g.lineWidth = 11; g.lineCap = "round"; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(277 + a * h, y + c * (h - 74)); g.lineTo(277 + a * h, y + c * (h - 28)); g.quadraticCurveTo(277 + a * h, y + c * h, 277 + a * (h - 28), y + c * h); g.lineTo(277 + a * (h - 74), y + c * h); g.stroke(); }
}
export function menu(g: Pen) {
  const [, main, , page] = PAINTS[0]; g.fillStyle = page; g.fillRect(0, 0, 554, 1194); say(g, "8:30", 56, 60, { s: 27 }); dot(g, 277, 48, 14, "#050706"); say(g, "Your cafe", 42, 146, { s: 50, w: 800 }); say(g, "Table 4", 512, 142, { s: 27, w: 600, c: SOFT, a: "right" });
  ([["cold", "Cold coffee", "₹150"], ["bun", "Bun maska", "₹80"], ["cappuccino", "Cappuccino", "₹170"], ["toast", "Cheese toast", "₹160"], ["chai", "Masala chai", "₹60"], ["cold", "Iced latte", "₹180"]] as const).slice(0, 6).forEach(([p, n, r], i) => { const x = 32 + (i % 2) * 252, y = 186 + Math.floor(i / 2) * 288; box(g, x, y, 238, 272, 28, "#fff"); photo(g, p, x + 9, y + 9, 220, 180, 21, 1); say(g, n, x + 18, y + 222, { s: 26, w: 800 }); say(g, r, x + 18, y + 254, { s: 23, w: 600, c: SOFT }); dot(g, x + 206, y + 236, 20, main); say(g, "+", x + 206, y + 247, { s: 32, w: 600, a: "center", c: "#fff" }); });
  box(g, 32, 1070, 490, 84, 42, main); say(g, "See your order", 277, 1122, { s: 31, a: "center", c: "#fff" });
}

/* Cards that come out of the gift box. 640 by 400 each. */
const W = 640, H = 400;
const wash = (g: Pen, a: string, b: string) => { const d = g.createLinearGradient(0, 0, W, H); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(0, 0, W, H); };
export function giftCard(g: Pen) {
  wash(g, "#e4541e", "#bd390c"); g.globalAlpha = 0.14; ring(g, 550, 296, 172, "#fff", 48); g.globalAlpha = 1;
  say(g, "Your cafe", 48, 70, { s: 42, c: "#ffe9dd" }); say(g, "Gift card", W - 48, 70, { s: 42, c: "#ffe9dd", a: "right" }); say(g, "₹500", 44, 280, { s: 160, w: 800, c: "#fff", ls: -0.05 }); say(g, "From Meher, for Kabir", 48, 352, { s: 38, w: 600, c: "#ffe9dd" });
}
export function passCard(g: Pen) {
  wash(g, "#1f5a45", "#10302a"); say(g, "Coffee pass", 48, 70, { s: 42, c: "#cbe8d7" }); say(g, "7 left", W - 48, 70, { s: 42, c: "#cbe8d7", a: "right" }); say(g, "10 coffees", 45, 200, { s: 96, w: 800, c: "#fff", ls: -0.045 });
  for (let i = 0; i < 10; i++) if (i < 7) dot(g, 74 + i * 54.7, 304, 21, "#fff"); else ring(g, 74 + i * 54.7, 304, 19, "rgb(255 255 255 / 0.5)", 4);
}
export function stampCard(g: Pen) {
  g.fillStyle = "#fff6ea"; g.fillRect(0, 0, W, H); say(g, "Stamps", 48, 70, { s: 42, c: "#7d4720" }); say(g, "4 of 6", W - 48, 70, { s: 42, c: "#7d4720", a: "right" });
  for (let i = 0; i < 6; i++) { const x = 134 + (i % 3) * 186, y = 160 + (i > 2 ? 112 : 0); if (i < 4) { dot(g, x, y, 46, "#7d4720"); cup(g, x + 2, y - 2, 78, "#fff6ea"); } else ring(g, x, y, 44, "#c9a789", 5, true); }
  say(g, "A brownie, on us", 48, 372, { s: 38, w: 600, c: "#7d4720" });
}

/** A dish to tap. 320 by 404. n is how many the visitor has asked for. */
export function dish(g: Pen, photoName: string, name: string, price: number, n: number) {
  g.fillStyle = n ? INK : "#fff"; g.fillRect(0, 0, 320, 404); photo(g, photoName, 14, 14, 292, 282, 24, 1.12); const c = n ? "#fff" : INK;
  say(g, name, 22, 342, { s: 34, w: 800, c }); say(g, `₹${price}`, 22, 380, { s: 29, w: 600, c: n ? "#fff" : SOFT }); dot(g, 270, 350, 30, HOT); say(g, n ? String(n) : "+", 270, n ? 363 : 366, { s: n ? 36 : 46, w: 800, a: "center", c: "#fff" });
}
