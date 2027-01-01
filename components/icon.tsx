"use client";

import { useEffect, useRef, type PointerEvent } from "react";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export type IconName = "bag" | "bell" | "card" | "chef" | "coins" | "crown" | "cup" | "events" | "gear" | "gift" | "guests" | "home" | "jar" | "khata" | "menu" | "mic" | "moon" | "office" | "outlets" | "phone" | "plus" | "receipt" | "sales" | "scooter" | "star" | "table" | "ticket";
const N = 24, asked = new Map<string, Promise<unknown>>();
/** The turning version is a strip of 24 pictures. It is fetched once, only when an icon is about to turn. */
const strip = (n: string) => { const src = `/i3/${n}-t.webp`; if (!asked.has(src)) { const i = new Image(); i.src = src; asked.set(src, i.decode().catch(() => { asked.delete(src); throw new Error("no strip"); })); } return asked.get(src)!; };

/**
 * A small 3D thing in full colour (made in the app repo, scripts/icons). It turns once when the button or link around it is touched.
 * once: also turns when it first comes into view. spin: a finger can turn it round and round.
 */
export function Icon({ name, once, spin, puck, className = "" }: { name: IconName; once?: boolean; spin?: boolean; puck?: boolean; className?: string }) {
  const el = useRef<HTMLSpanElement>(null), at = useRef(0), run = useRef(0), hold = useRef<{ x: number; v: number } | null>(null);
  const show = (f: number) => { at.current = f; const s = el.current?.style; if (!s) return; s.setProperty("--s", `url(/i3/${name}-t.webp)`); s.setProperty("--f", `${((((Math.round(f) % N) + N) % N) / (N - 1)) * 100}%`); el.current!.classList.add("on"); };
  const to = (end: number, ms: number) => { cancelAnimationFrame(run.current); const a = at.current, t0 = performance.now(); const go = () => { const k = Math.min(1, (performance.now() - t0) / ms); show(a + (end - a) * (1 - (1 - k) ** 3)); if (k < 1) run.current = requestAnimationFrame(go); else { at.current = 0; el.current?.classList.remove("on"); } }; go(); };
  const turn = () => { if (calm() || hold.current || el.current?.classList.contains("on")) return; void strip(name).then(() => to(N, 520)).catch(() => {}); };
  const turner = useRef(turn); useEffect(() => { turner.current = turn; });
  useEffect(() => {
    const me = el.current; if (!me || calm()) return;
    const over = me.closest<HTMLElement>("a, button, label, [data-turn]") ?? me, go = () => turner.current(), mouse = (e: globalThis.PointerEvent) => { if (e.pointerType === "mouse") go(); };
    over.addEventListener("pointerdown", go); over.addEventListener("pointerenter", mouse);
    let io: IntersectionObserver | undefined; if (once) { io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io!.disconnect(); setTimeout(go, 60); } }, { threshold: 0.6 }); io.observe(me); }
    return () => { over.removeEventListener("pointerdown", go); over.removeEventListener("pointerenter", mouse); io?.disconnect(); cancelAnimationFrame(run.current); me.classList.remove("on"); at.current = 0; };
  }, [once, name]);
  const let_go = () => { const h = hold.current; hold.current = null; return h; };
  const drag = spin ? {
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (calm()) return; cancelAnimationFrame(run.current); hold.current = { x: e.clientX, v: 0 }; e.currentTarget.setPointerCapture(e.pointerId); void strip(name).catch(() => {}); },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { const h = hold.current; if (!h) return; const d = ((e.clientX - h.x) / e.currentTarget.offsetWidth) * 14; h.x = e.clientX; h.v = d; if (d) void strip(name).then(() => { if (hold.current) show(at.current + d); }).catch(() => {}); },
    onPointerUp: () => { const h = let_go(); if (!h) return; const v = Math.max(-6, Math.min(6, h.v)); if (Math.abs(at.current) < 0.5 && !v) { turner.current(); return; } to(Math.round((at.current + v * 9) / N) * N, 1100); },
    onPointerCancel: () => { if (let_go() && at.current) to(Math.round(at.current / N) * N, 500); },
  } : {};
  return <span ref={el} className={`i3${puck ? " puck" : ""}${spin ? " spin" : ""}${className && ` ${className}`}`} aria-hidden="true" {...drag}><img src={`/i3/${name}.webp`} alt="" draggable={false} /></span>;
}
