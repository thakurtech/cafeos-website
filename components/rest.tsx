"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { extras, rest } from "@/content/site";
import { width } from "@/lib/letters";
import { fx } from "@/lib/sound";
import { Big } from "./big";

const all = extras.flat(), gap = 0.42;

/** Everything else, as a wall of words. One is lit at a time and says what it does; a tap lights another. */
export function Rest() {
  const [k, setK] = useState(0), box = useRef<HTMLElement>(null), touched = useRef(0);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 }); io.observe(box.current!); const t = setInterval(() => { if (seen && performance.now() - touched.current > 9000) setK((x) => (x + 5) % all.length); }, 2600); return () => { io.disconnect(); clearInterval(t); }; }, []);
  return (
    <section className="po po-rest" id="rest" data-say="rest" ref={box} aria-labelledby="t-rest">
      <Big id="t-rest" lines={rest.title} />
      <div className="wall">{extras.map((row) => <p key={row[0].name} style={{ "--w": (row.reduce((a, e) => a + width(e.name), 0) + (row.length - 1) * gap).toFixed(3) } as CSSProperties}>{row.map((e) => { const i = all.indexOf(e); return <button type="button" key={e.name} aria-pressed={i === k} onClick={() => { touched.current = performance.now(); navigator.vibrate?.(6); fx("note", i % 8); setK(i); }}>{e.name}</button>; })}</p>)}</div>
      <p className="wall-say" key={k} aria-live="polite">{all[k].text}</p>
      <dl className="sr">{all.map((e) => <div key={e.name}><dt>{e.name}</dt><dd>{e.text}</dd></div>)}</dl>
    </section>
  );
}
