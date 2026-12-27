"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { greetings, guide, type Mood } from "@/content/site";
import { whatsapp } from "@/lib/logic";
import { fx, hush, ready as fetchVoice, sound, speak } from "@/lib/sound";

type Do = { label: string; run?: () => void; href?: string; hot?: boolean };
type Now = { say: string; mood: Mood; does?: Do[] };
const $ = (q: string) => document.querySelector<HTMLElement>(q), calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches && !$(".story.live:not(:has(.sy-move))");
const greeting = () => { const h = new Date().getHours(); return greetings[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3]; };

/** Anna: a virtual guide who goes to a part of the page with the visitor and waits while they try it. Words are in content/site.ts. Her photo, public/guide/guide.webp, is AI-made; her moods are small movements of it, in app/globals.css. */
export function Guide({ form = false }: { form?: boolean }) {
  const [now, setNow] = useState<Now | null>(null), [psst, setPsst] = useState(false), [ready, setReady] = useState(false), [rest, setRest] = useState<Mood>("idle");
  const eye = useRef(0), glide = useRef(0), late = useRef<number[]>([]), marked = useRef<HTMLElement | null>(null), pokes = useRef(0), who = useRef<HTMLButtonElement>(null);

  const loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  const quiet = useCallback(() => { hush(); clearInterval(eye.current); cancelAnimationFrame(glide.current); late.current.forEach(clearTimeout); late.current = []; marked.current?.classList.remove("gd-mark"); marked.current = null; }, []);
  const soon = (ms: number, f: () => void) => { late.current.push(window.setTimeout(f, ms)); };
  const talk = (say: string, does?: Do[], mood: Mood = "talk", after: Mood = "idle") => { setNow({ say, does, mood }); const over = () => setNow((n) => (n && n.say === say ? { ...n, mood: after } : n)); if (!speak(say, over)) soon(Math.min(3200, 900 + say.length * 28), over); };
  const bye = useCallback(() => { quiet(); setNow(null); document.body.classList.remove("guiding"); try { sessionStorage.removeItem("guide"); } catch {} who.current?.focus({ preventScroll: true }); }, [quiet]);

  /** She starts talking at once while the page glides to the place. Any scroll by the visitor takes over. */
  const walk = (at: number | string, then: () => void, block = 0.12) => {
    quiet(); document.body.classList.add("guiding"); const s = $(".story"), el = typeof at === "string" ? $(at) : null; then(); if (typeof at === "string" ? !el : !s) return;
    const place = () => (typeof at === "number" ? s!.offsetTop + (at / 6) * (s!.offsetHeight - innerHeight) : el!.getBoundingClientRect().top + scrollY - innerHeight * block);
    if (calm()) return scrollTo({ top: place(), behavior: "instant" });
    const a = scrollY, t0 = performance.now(), off = () => { cancelAnimationFrame(glide.current); removeEventListener("wheel", off); removeEventListener("touchmove", off); };
    addEventListener("wheel", off, { passive: true }); addEventListener("touchmove", off, { passive: true });
    const step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 800)), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo({ top: a + (place() - a) * e, behavior: "instant" }); if (k < 1) glide.current = requestAnimationFrame(step); else off(); }; glide.current = requestAnimationFrame(step);
  };
  const mark = (q: string) => { marked.current = $(q); marked.current?.classList.add("gd-mark"); };
  /** Looks a few times a second for something the visitor has done. */
  const until = (test: () => boolean, then: () => void) => { clearInterval(eye.current); eye.current = window.setInterval(() => { if (test()) { clearInterval(eye.current); then(); } }, 180); };

  const menu = (say = `${greeting()} ${guide.hello}`, mood: Mood = "wave") => { quiet(); setPsst(false); talk(say, [{ label: "Show me how it works", run: () => tour(0), hot: true }, { label: "Find my plan", run: () => fit("start") }, { label: "Help me sign up", run: signUp }, { label: "I have a question", run: () => ask() }], mood); };
  const toggle = () => { const v = !sound.on; sound.set(v); if (!v) return; if (now?.does) { const back = now; if (!speak(now.say, () => {})) setNow(back); } else if (!form) { document.body.classList.add("guiding"); menu(guide.soundOn, "cheer"); } fetchVoice(guide.tour[0].say); };
  const tour = (i: number) => {
    const s = guide.tour[i]; if (!s) { quiet(); return menu(guide.end, "cheer"); }
    walk(s.at, () => {
      const after = guide.tour[i + 1]; fetchVoice(after ? after.say : guide.end); if (s.did) fetchVoice(s.did);
      const next: Do = { label: s.next ?? "Next", run: () => tour(i + 1), hot: true };
      talk(s.say, [s.did ? { label: "Skip", run: next.run } : next], "point", s.did ? "point" : "idle"); if (!s.did) return;
      const first = $('.sy-paints [aria-pressed="true"]'); until(() => (s.at === 1 ? !!$(".sy-order.on") : $('.sy-paints [aria-pressed="true"]') !== first), () => { late.current.forEach(clearTimeout); talk(s.did!, [next], "cheer"); });
    }, 0.02);
  };
  const fit = (k: "start" | "more") => { quiet(); const f = guide.fit[k]; talk(f.say, f.picks.map((p) => ({ label: p.label, run: () => { if ("next" in p) return fit(p.next); const q = `.plans article:nth-child(${["starter", "growth", "pro"].indexOf(p.plan) + 1})`; walk(q, () => { mark(q); talk(p.say, [{ label: `Get ${p.name}`, run: () => { try { sessionStorage.setItem("guide", "form"); } catch {} location.assign(`/start?plan=${p.plan}`); }, hot: true }, { label: "Back", run: () => fit("start") }], "point", "idle"); }, 0.08); } })), "think", "think"); };
  const ask = (say = guide.askMore) => { quiet(); talk(say, [...guide.asks.map((a) => ({ label: a.q, run: () => answer(a.a) })), { label: "Ask on WhatsApp", href: whatsapp("Hi CafeOS, I have a question.") }], "talk"); };
  const answer = (a: string) => { quiet(); talk(a, [{ label: "Another question", run: () => ask(guide.askAgain) }, { label: "Show me around", run: () => tour(0) }], "talk"); };
  const signUp = () => walk(".su", beside, 0.06);
  /** Stays next to the form and talks about the question that is open. */
  const beside = () => {
    let was = ""; const look = () => {
      const n = Number($(".su-top p")?.textContent?.match(/\d/)?.[0] ?? 0), is = $(".su-done") ? "done" : $(".su .err") ? "fix" : String(n); if (is === was) return; was = is; late.current.forEach(clearTimeout);
      if (is === "done") { clearInterval(eye.current); talk(guide.formDone, [{ label: `Bye, ${guide.name}`, run: bye, hot: true }], "cheer", "wave"); } else if (is === "fix") talk(guide.formFix, undefined, "think", "point"); else talk(guide.form[n - 1] ?? guide.form[0], undefined, n > 1 ? "cheer" : "point", "idle");
    }; look(); clearInterval(eye.current); eye.current = window.setInterval(look, 200);
  };

  const begin = useRef(beside); useEffect(() => { begin.current = beside; });
  useEffect(() => { // she says hello once per visit, a moment after the page is ready
    let kept = ""; try { kept = sessionStorage.getItem("guide") ?? ""; } catch {}
    const a = setTimeout(() => { setReady(true); if (form && kept === "form") { document.body.classList.add("guiding"); begin.current(); } else setRest("wave"); }, 900), b = setTimeout(() => { if (kept) return; setPsst(true); try { sessionStorage.setItem("guide", "met"); } catch {} }, 2200), c = setTimeout(() => { setPsst(false); setRest("idle"); }, 9500);
    return () => { [a, b, c].forEach(clearTimeout); quiet(); document.body.classList.remove("guiding"); };
  }, [form, quiet]);
  useEffect(() => { if (!now) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") bye(); }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [now, bye]);

  const poke = () => { navigator.vibrate?.(8); if (!now) { document.body.classList.add("guiding"); if (form) { setPsst(false); return beside(); } return menu(); } const s = guide.tickle[pokes.current++ % guide.tickle.length], back = now; setNow({ ...now, say: s, mood: "cheer" }); speak(s, () => {}); soon(sound.on ? 2600 : 1500, () => setNow((n) => (n?.say === s ? { ...back, mood: "idle" } : n))); };
  useEffect(() => sound.again(), []);
  const mood = now?.mood ?? rest;
  const ear = <button type="button" className="gd-ear" aria-pressed={loud} aria-label={loud ? "Turn sound off" : "Turn sound on"} onClick={toggle}>{loud ? <i><b /><b /><b /><b /></i> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" /><path className="line" d="m16.500 9.500 5 5m0-5-5 5" /></svg>}<span>{loud ? "Sound on" : "Sound"}</span></button>;
  return (
    <aside className={`gd${ready ? " on" : ""}${form ? " form" : ""}${now ? " open" : ""}`} aria-label={`${guide.name}, ${guide.role.toLowerCase()}`} inert={!ready}>
      {!now && <div className="gd-side">{psst && <button type="button" className="gd-psst" onClick={poke}>{guide.psst}</button>}{ear}</div>}
      <button type="button" ref={who} className="gd-who" aria-label={now ? `Tap ${guide.name}` : `${guide.name}: ${guide.psst}`} onClick={poke}>{ready && <img src="/guide/guide.webp" alt="" width={440} height={742} draggable={false} data-mood={mood} />}</button>
      {now && <section className="gd-card">
        <header><b>{guide.name}</b><span>{guide.role}</span>{ear}<button type="button" className="gd-x" aria-label={`Close ${guide.name}`} onClick={bye}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
        <p role="status" key={now.say}>{now.say}</p>
        {now.does && <div className="gd-do" key={now.does.map((d) => d.label).join()}>{now.does.map((d) => d.href ? <a key={d.label} href={d.href} target="_blank" rel="noopener">{d.label}</a> : <button type="button" key={d.label} className={d.hot ? "hot" : undefined} onClick={() => { fx("tap"); d.run?.(); }}>{d.label}</button>)}</div>}
      </section>}
    </aside>
  );
}
