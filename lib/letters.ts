/** How wide each big letter is, in parts of its height, measured from app/type/anton.woff2. With this a line can be made exactly as wide as its place, without waiting for the browser. */
const wide: Record<string, number> = { " ": 0.234, "!": 0.229, "&": 0.52, "'": 0.214, "’": 0.232, ",": 0.236, "-": 0.311, ".": 0.229, "?": 0.492, "₹": 0.509, "1": 0.331, A: 0.485, B: 0.479, C: 0.474, D: 0.493, E: 0.412, F: 0.399, G: 0.485, H: 0.499, I: 0.227, J: 0.466, K: 0.472, L: 0.397, M: 0.746, N: 0.498, O: 0.486, P: 0.472, Q: 0.494, R: 0.477, S: 0.461, T: 0.396, U: 0.474, V: 0.469, W: 0.712, X: 0.484, Y: 0.446, Z: 0.41 };
/** An accent makes no letter wider. A letter from another alphabet comes from the ordinary font, which is about twice as wide. */
export const width = (line: string) => [...line.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()].reduce((a, c) => a + (wide[c] ?? (/[\u0000-\u024f]/.test(c) ? 0.494 : 0.9)), 0);
/** Splits a name over at most `most` lines so that the longest line is as short as it can be: "Cold coffee" becomes two lines, "Chai" stays one. */
export function lines(name: string, most = 2): string[] {
  const w = name.trim().split(/\s+/); if (w.length < 2 || most < 2) return [w.join(" ")];
  let best = [w.join(" ")], size = Infinity;
  for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(" "), ...lines(w.slice(i).join(" "), most - 1)], k = Math.max(...l.map(width)); if (k < size - 0.01) { best = l; size = k; } }
  return best;
}
