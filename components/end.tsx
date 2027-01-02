"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lines, type Mood } from "@/content/site";
import { speak } from "@/lib/sound";
import { Figure } from "./figure";

/** The end of the homepage: Anna behind the counter, under a sign that has no name yet. The counter is a second layer of the same photo, so she really stands behind it. */
export function End() {
  const box = useRef<HTMLElement>(null), [near, setNear] = useState(false), [here, setHere] = useState(false), [mood, setMood] = useState<Mood>("idle");
  useEffect(() => { const a = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: "60%" }), b = new IntersectionObserver(([e]) => setHere(e.isIntersecting), { threshold: 0.45 }); a.observe(box.current!); b.observe(box.current!); return () => { a.disconnect(); b.disconnect(); }; }, []);
  useEffect(() => { if (!here) return setMood("idle"); setMood("wave"); let t = window.setTimeout(() => setMood("idle"), 3200); speak(lines.end, () => setMood("idle"), () => { clearTimeout(t); setMood("talk"); }); return () => clearTimeout(t); }, [here]);
  return (
    <section className="end" ref={box} data-say="" id="signup" aria-labelledby="t-end">
      <div className="end-photo" aria-hidden="true"><i className="back" />{near && <span><Figure mood={mood} says={mood === "talk"} /></span>}<i className="front" /></div>
      <a className="board" href="/start" aria-label="An empty sign. Put your cafe's name on it."><i /><i /><b>Your cafe</b></a>
      <div className="end-say"><h2 id="t-end">See your name on it.</h2><p>Anna puts it on the sign, the menu, the kitchen screen and the bills, and shows you all of it working.</p><div className="row"><a className="btn" href="/start">See it with your cafe</a><Link className="btn line" href="/contact">Just call me</Link></div></div>
    </section>
  );
}
