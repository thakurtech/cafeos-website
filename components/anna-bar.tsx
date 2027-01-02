"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { guide, lines, type Mood } from "@/content/site";
import { hush, ready, sound, speak } from "@/lib/sound";
import { Figure, spell } from "./figure";

type Place = keyof typeof lines;
/** Anna on the homepage: one bar at the bottom, in the same place as in her demo, with a line for the place the visitor has scrolled to. She has the bar to herself, so she never covers the page. A tap on her turns her voice on. */
export function AnnaBar() {
  const [at, setAt] = useState<Place | "">(""), [met, setMet] = useState(false), [say, setSay] = useState<{ text: string; beat?: number }>({ text: "", beat: 0 }), [mood, setMood] = useState<Mood>("idle"), last = useRef(""), loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  useEffect(() => { // the place in the middle of the screen is the one she talks about
    const on = new Map<Element, boolean>(), io = new IntersectionObserver((l) => { for (const e of l) on.set(e.target, e.isIntersecting); const t = [...on].find(([, v]) => v)?.[0] as HTMLElement | undefined; if (t) { setAt((t.dataset.say ?? "") as Place | ""); if (t.dataset.say) setMet(true); } }, { rootMargin: "-50% 0px -50% 0px" }); // a line across the middle
    document.querySelectorAll("[data-say]").forEach((e) => io.observe(e)); const again = sound.again(); return () => { io.disconnect(); again(); hush(); };
  }, []);
  useEffect(() => {
    if (!at || (last.current === at && !loud)) return; last.current = at; const text = lines[at], t = setTimeout(() => { let quiet = 0; const over = () => setMood("idle"), show = (beat?: number) => { setSay({ text, beat }); setMood("talk"); }, when = speak(text, over, show); if (!when) { show(0); quiet = window.setTimeout(over, 900 + text.length * 40); } else if (when === "later") setSay({ text, beat: 0 }); clear = () => clearTimeout(quiet); }, 260); // someone who scrolls past doesn't set her off
    const next = Object.keys(lines)[Object.keys(lines).indexOf(at) + 1] as Place | undefined; if (next) ready(lines[next]); let clear = () => {}; return () => { clearTimeout(t); clear(); };
  }, [at, loud]);
  return (
    <aside className={at ? "anna up" : "anna"} aria-label={`${guide.name}, ${guide.role.toLowerCase()}`} inert={!at}>
      <button type="button" className="anna-who" aria-pressed={loud} aria-label={loud ? "Turn Anna's voice off" : "Hear Anna"} onClick={() => sound.set(!loud)}>{met && <Figure mood={mood} says={mood === "talk"} />}<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4.500v-15L8 9z" />{loud ? <path className="w" d="M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a7.800 7.800 0 0 1 0 11" /> : <path className="w" d="m16.500 9.500 5 5m0-5-5 5" />}</svg></i></button>
      <p key={say.text}>{spell({ say: say.text, beat: say.beat })}</p>
      <a className="anna-go" href="/start">Show me my cafe</a>
    </aside>
  );
}
