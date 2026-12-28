"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Mood } from "@/content/site";
import { bring, type Anna } from "@/lib/anna";
import { level, sound } from "@/lib/sound";

/** Her words, one by one, lighting up as she says them. */
export const delay = (w: Element) => (w as HTMLElement).style.getPropertyValue("--d");
export const spell = ({ say, beat }: { say: string; beat?: number }) => { const all = say.split(" "), size = say.length, long = beat ? beat * 0.94 : Math.min(2.6, size * 0.03); let at = 0; return all.map((w, i) => { const d = (at / size) * long; at += w.length + 1; return <span key={i} className={beat === undefined ? "wait" : undefined} style={{ "--d": `${d.toFixed(2)}s` } as CSSProperties}>{w}{i < all.length - 1 ? " " : ""}</span>; }); };

/** How open her mouth is: her voice when sound is on, otherwise a made-up murmur. */
const voice = () => { if (sound.on) return level(); const t = performance.now() / 1000; return Math.max(0, Math.sin(t * 11) * 0.06 + Math.sin(t * 6.300 + 1) * 0.050); };
export function Figure({ mood, says }: { mood: Mood; says: boolean }) {
  const box = useRef<HTMLSpanElement>(null), anna = useRef<Anna | null>(null), last = useRef({ mood, says });
  useEffect(() => { anna.current = bring(box.current!, voice, matchMedia("(prefers-reduced-motion: reduce)").matches && !document.querySelector(".story.live:not(:has(.sy-move))")); anna.current.mood(last.current.mood, last.current.says); return () => anna.current?.free(); }, []);
  useEffect(() => { last.current = { mood, says }; anna.current?.mood(mood, says); }, [mood, says]);
  return <span className="an" ref={box}>{["calm", "talk", "joy"].map((b) => <img key={b} className="an-body" data-body={b} src={`/guide/anna-${b}.svg`} alt="" width={542} height={606} draggable={false} />)}<span className="an-head"><img src="/guide/anna-head.svg" alt="" width={542} height={606} draggable={false} /><svg viewBox="0 0 542 606" aria-hidden="true" /></span></span>;
}
