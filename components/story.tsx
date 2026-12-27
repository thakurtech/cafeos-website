"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { story, storyDishes } from "@/content/site";
import { rupees } from "@/lib/logic";

type Live = { colour: (i: number) => void; free: () => void };
const N = story.length + 2, paints = ["#d2400d", "#2453a6", "#1f6b45", "#85305f"], names = ["Orange", "Blue", "Green", "Plum"];

/** The CafeOS film, live. Scrolling moves through it, and what the visitor orders goes to the kitchen and onto the bill. Words are in content/site.ts, the 3D is in lib/story. */
export function Story({ first, last }: { first: ReactNode; last: ReactNode }) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), live = useRef<Live | null>(null);
  const [at, setAt] = useState(0), [on, setOn] = useState(false), [order, setOrder] = useState<number[]>([]), [paint, setPaint] = useState(0), [calm, setCalm] = useState<boolean | null>(null);
  useEffect(() => { let go = false; try { go = localStorage.getItem("cafeos-move") === "1"; } catch {} setCalm(matchMedia("(prefers-reduced-motion: reduce)").matches && !go); }, []);
  useEffect(() => {
    if (calm === null) return; let gone = false;
    void (async () => {
      try {
        const { mountStory } = await import("@/lib/story"); if (gone) return;
        const made = await mountStory(canvas.current!, { link: `${location.origin}/table`, calm, dishes: storyDishes, section: root.current!, ordered: setOrder, painted: setPaint, failed: () => { live.current = null; setOn(false); } });
        if (gone) return made.free(); live.current = made; setOn(true);
      } catch { /* no 3D here: the picture and the words stay */ }
    })();
    return () => { gone = true; live.current?.free(); live.current = null; };
  }, [calm]);
  useEffect(() => {
    let f = 0; const read = () => { f = 0; const el = root.current!; setAt(Math.round(Math.min(1, Math.max(0, (scrollY - el.offsetTop) / (el.offsetHeight - innerHeight))) * (N - 1))); }, go = () => { f ||= requestAnimationFrame(read); };
    read(); addEventListener("scroll", go, { passive: true }); return () => { cancelAnimationFrame(f); removeEventListener("scroll", go); };
  }, []);
  const go = (i: number) => { const el = root.current!; scrollTo({ top: el.offsetTop + (i / (N - 1)) * (el.offsetHeight - innerHeight) }); };
  const things = order.reduce((a, b) => a + b, 0), total = order.reduce((s, n, i) => s + n * storyDishes[i].price, 0), side = (i: number) => `sy-words${i === at ? " on" : i < at ? " past" : ""}`;
  return (
    <section className={on ? "story live" : "story"} id="features" ref={root} style={{ "--n": N } as CSSProperties}>
      <div className="sy-stage" data-at={at}>
        <picture><source media="(max-width: 45rem)" srcSet="/story/tall.webp" /><img src="/story/wide.webp" alt="" fetchPriority="high" /></picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className={`sy-first ${side(0)}`} inert={at !== 0}>{first}</div>
        {story.map((s, i) => <div className={side(i + 1)} key={s.title} inert={at !== i + 1}>
          <h2>{s.title.split(" ").map((w, j) => <span key={j} style={{ "--w": j } as CSSProperties}>{w} </span>)}</h2><p>{s.text}</p>
          {s.id === "app" && <div className="sy-paints" role="group" aria-label="Colour of the app">{paints.map((c, j) => <button type="button" key={c} aria-label={names[j]} aria-pressed={j === paint} style={{ "--c": c } as CSSProperties} onClick={() => live.current?.colour(j)} />)}</div>}
        </div>)}
        <div className={`sy-last ${side(N - 1)}`} inert={at !== N - 1}>{last}</div>
        <button type="button" className={at === 1 && things ? "sy-order on" : "sy-order"} inert={!(at === 1 && things)} onClick={() => go(2)}><span key={things}>{things} {things === 1 ? "item" : "items"}, {rupees(total)}</span><b>Send to the kitchen</b></button>
        <nav className="sy-dots" aria-label="Scenes">{["Scan", ...story.map((s) => s.name), "Everything"].map((n, i) => <button type="button" key={n} aria-label={n} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} />)}</nav>
        {calm && <button type="button" className="sy-move" onClick={() => { try { localStorage.setItem("cafeos-move", "1"); } catch {} setCalm(false); }}>Turn animations on</button>}
      </div>
    </section>
  );
}
