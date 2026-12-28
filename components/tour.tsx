"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import { callTimes, greetings, guide, plans, unnamed, type Mood } from "@/content/site";
import { asks, devices, first, intro, kinds, list, night, outro, parts, places, sums, toys, type Device, type Kind, type Part, type Step, type Want } from "@/content/tour";
import { cleanName, cleanPhone, deal, rupees, whatsapp, type Pay } from "@/lib/logic";
import type { Mini, Spot, Toy } from "@/lib/mini";
import { forget, fx, hush, ready as fetchVoice, sound, speak } from "@/lib/sound";
import { frameOf, looks, openCafe, paints, readLink, slugOf, type Cafe, type Heard, type Screen, type World } from "@/lib/tour";
import { delay, Figure, spell } from "./figure";
import { Careful, numbers, SmallCafe, type Scene } from "./tour-cafe";
import { Asks, Buzz, kindOf, Leaving, List, PlanSlip, Sign, Stage, type Note, type Out } from "./tour-stage";

type Btn = { label: string; run?: () => void; href?: string; hot?: boolean };
type Line = { line: string; say: string; mood: Mood; does: Btn[]; beat?: number; done?: boolean };
type Form = "" | "name" | "cafe" | "place" | "phone";
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms)), greeting = () => { const h = new Date().getHours(); return greetings[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3]; };
const later = () => { let now!: () => void; const then = new Promise<void>((ok) => { now = ok; }); return { then, now }; };
const memo = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k) ?? ""; sessionStorage.setItem(k, v); } catch { /* a private window */ } return ""; };
const partOf = (id: string) => parts.find((p) => p.id === id)!, main = parts.filter((p) => p.side !== "more").map((p) => p.id);

/** The guided demo. Anna asks for a name, a cafe, its colour and its kind, opens a small model of it (lib/mini) for a busy evening, and explains whatever the visitor taps in it. Every screen is
 * the app itself, running in this browser on made-up orders (lib/tour.ts). Her words and what she points at are in content/tour.ts. */
export function Tour() {
  const [line, setLine] = useState<Line | null>(null), [form, setForm] = useState<Form>(""), [cafe, setCafe] = useState<Cafe>({ name: "", color: "orange", look: "bold", kind: "coffee" }), [world, setWorld] = useState<World | null>(null);
  const [on, setOn] = useState(false), [front, setFront] = useState<Device>("guest"), [second, setSecond] = useState(false), [view, setView] = useState<"" | "map" | "list" | "ask" | "sums">(""), [out, setOut] = useState<Out | null>(null), [note, setNote] = useState<Note | null>(null), [end, setEnd] = useState<"" | "starter" | "growth">(""), [sent, setSent] = useState(false);
  const [pay, setPay] = useState<Pay>("yearly"), [seen, setSeen] = useState<string[]>([]), [want, setWant] = useState<Want | "">(""), [quiet, setQuiet] = useState(false), [step, setStep] = useState<{ part: Part; i: number } | null>(null), [wrong, setWrong] = useState(""), [asked, setAsked] = useState(-1);
  const mini = useRef<Mini | null>(null), [has, setHas] = useState<boolean | null>(null), [busy, setNight] = useState(false), [spot, setSpot] = useState<Spot | "">(""), [paint, setPaint] = useState(false), [sum, setSum] = useState(0); // the small cafe
  const who = useRef({ name: "", today: "", city: "", tables: "", kind: "", phone: "", trap: "", by: "wa" as "wa" | "call" }), now = useRef({ cafe, want: "" as Want | "", seen: [] as string[], quiet: false, on: false, line: null as Line | null, step: null as { part: Part; i: number } | null, view: "" as string, spot: "" as string }), screens = useRef<{ guest?: Screen; staff?: Screen }>({}), run = useRef(0), eye = useRef(0), turn = useRef(0), late = useRef<number[]>([]), bell = useRef(0), left = useRef(false), dressed = useRef<Promise<unknown>>(Promise.resolve()), words = useRef<HTMLParagraphElement>(null), box = useRef<HTMLDivElement>(null), broken = useRef(false), order = useRef({ id: "", number: 0, token: "" }), w = useRef<World | null>(null), before = useRef<Line | null>(null);
  const [came] = useState(() => later()), [here] = useState(() => { const a = later(), b = later(); return { guest: a.then, staff: b.then, up: { guest: a.now, staff: b.now } }; }); // when each screen has said it is there
  const loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  useEffect(() => { now.current = { cafe, want, seen, quiet, on, line, step, view, spot }; }, [cafe, want, seen, quiet, on, line, step, view, spot]); // buttons she made a while ago must still see what is true now

  /* Her words. A new line waits until she has finished the one before it. */
  const soon = (ms: number, f: () => void) => { late.current.push(window.setTimeout(f, ms)); };
  const talk = useCallback((text: string, does: Btn[] = [], mood: Mood = "talk", then?: () => void) => {
    const me = ++turn.current, say = text.replace("{n}", who.current.name ? `, ${who.current.name}` : ""); late.current.forEach(clearTimeout); late.current = []; forget(); if (now.current.quiet) { setLine({ line: text, say, mood: "idle", does, done: true }); return; }
    const show = (beat?: number) => { if (turn.current === me) setLine({ line: text, say, does, mood, beat }); }, over = () => { if (turn.current !== me) return; setLine((n) => n && { ...n, mood: "idle", done: true }); if (then) soon(500, () => { if (turn.current === me) then(); }); }, when = speak(unnamed(text), over, show);
    if (when === "later") return setLine((n) => (n ? { ...n, does } : { line: text, say, does, mood, beat: 0 })); show(when ? undefined : 0); if (!when) soon(Math.min(4200, 900 + say.length * 45), over);
  }, []);
  const put = (does: Btn[], mood?: Mood) => setLine((n) => n && { ...n, does, ...(mood && { mood }) });

  /* The screens */
  const fill = (t: string) => t.replace(/\{slug\}/g, slugOf(now.current.cafe.name)).replace(/\{token\}/g, order.current.token).replace(/\{order\}/g, String(order.current.number));
  const halt = () => { run.current++; clearInterval(eye.current); screens.current.guest?.unpoint(); screens.current.staff?.unpoint(); setOut(null); setEnd(""); setForm(""); setView(""); setNight(false); setSpot(""); setPaint(false); };
  const met = async (s: Step, scr: Screen) => { const d = s.done!; if (d.leave) return left.current; if (d.at) return scr.path().includes(d.at); if (d.has) return scr.has(fill(d.has)); return (await w.current!.sql(`select 1 from orders where id = $1 and (${d.sql})`, [order.current.id])).length > 0; };
  const opened = async () => { let slow = true; const t = setTimeout(() => { if (slow) talk(intro.slow, [], "think"); }, 7000); await Promise.all([w.current!.ready, here.guest, dressed.current]); slow = false; clearTimeout(t); setOn(true); setSecond(true); if (innerWidth > 760) void here.staff.then(() => { if (screens.current.staff?.path() === "/") void screens.current.staff.go("/app/kitchen"); }); };

  /** One step of one part: opens the page, says the line, points, and moves on by itself when the visitor has done it. */
  const play = async (id: string, i = 0): Promise<void> => {
    halt(); if (broken.current) return finish(); const me = run.current, go = () => me === run.current, part = partOf(id), s = part.steps[i], d = frameOf(s.on); await opened(); if (d === "staff") await here.staff; if (!go()) return;
    const W = w.current!, scr = screens.current[d]!, C = now.current.cafe, last = i === part.steps.length - 1, next = () => void play(id, i + 1); left.current = false; setStep({ part, i }); setSeen((x) => (x.includes(id) ? x : [...x, id]));
    if (s.first === "regular") await W.regular(screens.current.guest!, C); if (s.first === "home") W.home(screens.current.guest!, C.name); if (s.first === "cook" || s.first === "pay") order.current = await W.wants(s.first); else { const o = await W.newest(); if (o) order.current = o; } if (s.first === "packed") await W.packed(order.current.id);
    if (!go()) return; if (s.go && (scr.path() !== fill(s.go) || s.first || scr.has("dialog[open]"))) await scr.go(fill(s.go)); if (!go()) return; setFront(s.on); if (s.see) void pause(450).then(() => { if (go()) scr.scroll(fill(s.see!)); });
    const on1 = last ? onward(part) : [{ label: "Next", run: next, hot: true }], show = async () => { for (const [what, arg] of s.show ?? []) { if (!go()) return; if (what === "wait") await pause(arg); else { await scr[what](fill(arg)); await pause(120); } } };
    talk(s.say, s.done ? [{ label: "Show me", run: () => void show(), hot: true }, { label: "Skip", run: last ? () => put(on1) : next }] : on1, s.point ? "point" : "talk"); const after = part.steps[i + 1]?.say; if (after) fetchVoice(after);
    if (!s.done) return; if (s.point && !now.current.quiet) void pause(350).then(() => { if (go()) void scr.point(fill(s.point!)); });
    let asking = false; eye.current = window.setInterval(async () => {
      if (asking || !go()) return; asking = true; for (const [box, text] of s.fill ?? []) if (scr.value(box) === "") await scr.type(box, text); const ok = await met(s, scr).catch(() => false); asking = false; if (!ok || !go()) return;
      clearInterval(eye.current); scr.unpoint(); fx("sparkle"); if (last || s.stay) return put(on1, "cheer"); put([], "cheer"); await pause(900); if (go()) next();
    }, 260);
  };
  /** After a part: the list, or what naturally follows. */
  const onward = (part: Part): Btn[] => {
    if (part.id === "site" && !who.current.today && !now.current.quiet) return [{ label: "Next", run: chat, hot: true }]; const all: Btn = { label: "Back to your cafe", run: () => open("map") }, line = [...(now.current.want ? first[now.current.want] : []), ...main], next = part.side === "more" ? undefined : part.then ?? line.find((x) => x !== part.id && !now.current.seen.includes(x));
    return next ? [{ label: `Next: ${partOf(next).name}`, run: () => void play(next), hot: true }, all] : [{ ...all, hot: true }];
  };
  const listDoes = (): Btn[] => [{ label: "Get it for my cafe", run: () => finish(), hot: now.current.seen.length > 4 }, { label: "Ask Anna", run: () => open("ask") }];
  /** Their cafe as a map, the plain list of parts, or the questions. */
  const open = (v: "map" | "list" | "ask") => {
    fx("flip"); if (v === "ask") { before.current = now.current.line; setAsked(-1); setView("ask"); return talk(guide.askMore, [{ label: "Something else", href: whatsapp("Hi CafeOS, I have a question.") }, { label: "Done", run: shut, hot: true }]); }
    const m = mini.current, n = now.current.seen.length; halt(); setStep(null); setOn(true); setSecond(true); setView(v === "map" && !m ? "list" : v); if (v === "map" && m) { m.settle(5 + n); m.look(null); void m.anna.go(null).then(() => { if (n) m.anna.cheer(); else m.anna.wave(); }); } talk(n < 1 ? list.first : n > 5 ? list.many : list.again, listDoes(), "talk");
  };
  /** Goes into one place of the cafe. With one thing to see it opens by itself, otherwise she asks. */
  const visit = async (id: Spot) => {
    const p = places.find((x) => x.id === id)!, m = mini.current, left = p.parts.filter((x) => !now.current.seen.includes(x)); if (!m) return; halt(); setStep(null); const me = run.current; m.look(id); void m.anna.go(id); setSpot(id); 
    if (id === "safe") { setView("sums"); return talk(p.say!, [{ label: "Done", run: () => open("map"), hot: true }]); } setView("map");
    if (p.parts.length > 1) return talk(p.say!, [{ label: `Start with ${partOf(left[0] ?? p.parts[0]).name.replace(/^(A|The|Your|What) /, (w) => w.toLowerCase())}`, run: () => void play(left[0] ?? p.parts[0]), hot: true }]); put([]); await pause(800); if (me === run.current) void play(p.parts[0]);
  };
  const tapped = (x: Spot | Toy) => { const v = now.current.view; if (v !== "map" && v !== "sums") return; if (!(x in toys)) { if (x !== now.current.spot) void visit(x as Spot); return; } if (!now.current.quiet && now.current.line?.done) talk(toys[x as Toy], now.current.line.does, x === "cook" ? "think" : "cheer"); };
  const answer = (i: number) => { setAsked(i); fx("tap"); talk(asks[i].a, [{ label: "Something else", href: whatsapp(`Hi CafeOS, I have a question. `) }, { label: "Done", run: shut, hot: true }], "talk"); };
  const shut = () => { forget(); const was = before.current; turn.current++; late.current.forEach(clearTimeout); setView(now.current.step || !now.current.on ? "" : mini.current ? "map" : "list"); if (!now.current.step && mini.current) mini.current.look(null); if (was) setLine({ ...was, mood: "idle", done: true }); };
  /** Looking around alone. She waits, and picks up where they were. */
  const look = async (d: Device) => {
    fx("flip"); const was = step; halt(); setFront(d); if (d !== "guest") await here.staff; const st = screens.current.staff, p = st?.path() ?? ""; if (d === "kitchen" && !p.startsWith("/app/kitchen")) await st?.go("/app/kitchen"); if (d === "owner" && (p.startsWith("/app/kitchen") || p === "/")) await st?.go("/app/today"); if (d === "guest" && screens.current.guest?.path() === "/") await screens.current.guest.go(`/${slugOf(now.current.cafe.name)}`);
    setLine((n) => n && { ...n, mood: "idle", done: true, does: [...(was ? [{ label: `Back to: ${was.part.name}`, run: () => void play(was.part.id, was.i), hot: true }] : []), { label: "See the list", run: () => open("list"), hot: !was }] });
  };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dress = (c: Partial<Cafe>) => { const C = { ...now.current.cafe, ...c }, W = w.current!, other = C.kind !== now.current.cafe.kind || "kind" in c; now.current.cafe = C; setCafe(C); dressed.current = dressed.current.then(async () => { if (other) await W.menu(C.kind); await Promise.all([W.dress(C), W.owner(who.current.name)]); }); return dressed.current; };
  const wear = async (c: Partial<Cafe>) => { fx("note", Object.keys(paints).indexOf(c.color ?? "") + 1); await dress(c); await Promise.all([screens.current.guest?.again(), screens.current.staff && screens.current.staff.path() !== "/" ? screens.current.staff.again() : null]); };

  /* The questions she asks */
  const askCafe = () => { setForm("cafe"); talk(intro.cafe, [], "talk"); };
  const named = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const n = cleanName(String(new FormData(e.currentTarget).get("called") ?? "")); fx("tap"); if (n) { who.current.name = n; memo("guide-name", n); } memo("guide-asked", "1"); askCafe(); };
  const housed = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const n = String(new FormData(e.currentTarget).get("cafe") ?? "").replace(/\s+/g, " ").trim().slice(0, 32) || "Your Cafe"; (document.activeElement as HTMLElement | null)?.blur(); fx("bell"); setForm(""); now.current.cafe = { ...now.current.cafe, name: n }; setCafe(now.current.cafe); mini.current?.look(null, 1200);
    const q = new URLSearchParams(location.search), to = q.get("plan"); if (q.get("pay") === "monthly") setPay("monthly"); if (to === "starter" || to === "growth") { void dress({}); return finish(to); }
    void dress({}); setPaint(true); talk(intro.colour, [{ label: "That's it", run: askKind, hot: true }], "cheer");
  };
  const askKind = () => { setPaint(false); talk(intro.kind, (Object.keys(kinds) as Kind[]).map((k) => ({ label: kinds[k].label, run: () => { who.current.kind = kinds[k].label; void dress({ kind: k }); void evening(); } }))); };
  /** A busy evening in their cafe, one scene for each of her lines. Then they look around by themselves. */
  const evening = async () => {
    halt(); setStep(null); const me = run.current, W = w.current!; if (!mini.current) { talk(intro.opening, [], "cheer"); await Promise.race([came.then, pause(3500)]); if (me !== run.current) return; } const m = mini.current; if (!m) return void play("site");
    void W.ready.then(() => dressed.current).then(() => W.tonight()).then((t) => { if (mini.current !== m) return; m.orders(t.orders, t.sum); setSum(t.sum); }).catch(() => {}); if (now.current.quiet || calm()) return after();
    setNight(true); for (const [i, x] of night.entries()) { const said = later(); talk(x.say, [{ label: "Skip", run: after }], x.act === "party" || x.act === "close" ? "cheer" : "talk", said.now); if (night[i + 1]) fetchVoice(night[i + 1].say); await Promise.all([m.act(x.act), said.then]); if (me !== run.current) return; } after();
  };
  const after = () => { halt(); mini.current?.settle(5); mini.current?.look(null); if (now.current.quiet) return open("map"); chat(); };
  const chat = () => { halt(); setStep(null); talk(intro.today.say, intro.today.picks.map((p) => ({ label: p.label, run: () => { who.current.today = p.label; talk(p.say, intro.wants.map((x) => ({ label: x.label, run: () => { now.current.want = x.id; setWant(x.id); open("map"); } }))); } }))); };

  /* The end: the price, then WhatsApp or a call */
  const finish = (to?: "starter" | "growth") => { halt(); setStep(null); setSent(false); const p = to ?? (now.current.want === "guests" ? "growth" : "starter"); setEnd(p); fx("print"); talk(to ? outro.direct : outro[p], enough(), "cheer", () => { if (!to) talk(outro.ask, enough(), "talk"); }); };
  const enough = (): Btn[] => [{ label: "WhatsApp us", run: () => place("wa"), hot: true }, { label: "Call me", run: () => place("call") }, { label: "Look around", run: around }];
  const around = () => { setEnd(""); if (broken.current) return finish(); if (now.current.on) open("map"); else void evening(); };
  const place = (by: "wa" | "call") => { who.current.by = by; setForm("place"); setWrong(""); talk(outro.place, [], "talk"); };
  const planLine = () => { const p = plans.find((x) => x.id === end)!; return pay === "yearly" ? `${p.name}, yearly, ${rupees(deal(p.price).year)}` : `${p.name}, monthly by autopay, ${rupees(p.price)}`; }, wish = () => intro.wants.find((x) => x.id === want)?.label ?? "";
  const theirs = () => { const n = numbers(); return n ? `${n.bills} bills a day, about ${rupees(n.each)} each, ${n.share}% through delivery apps` : ""; };
  const letter = () => { const v = who.current; return ["Hi CafeOS, I'd like it for my cafe.", v.name && `Name: ${v.name}`, `Cafe: ${[cafe.name, v.city].filter(Boolean).join(", ")}`, v.kind && `Kind: ${v.kind}`, v.tables && `Tables: ${v.tables}`, v.today && `Now: ${v.today}`, theirs() && `Numbers: ${theirs()}`, wish() && `First: ${wish()}`, end && `Plan: ${planLine()}`].filter(Boolean).join("\n"); };
  const askPhone = () => { who.current.by = "call"; setForm("phone"); talk(outro.phone, [], "talk"); };
  const placed = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); who.current.city = String(f.get("city") ?? "").trim().slice(0, 60); who.current.tables = String(f.get("tables") ?? "").replace(/\D/g, "").slice(0, 3); fx("tap"); if (who.current.by === "call") return askPhone(); setForm(""); const url = whatsapp(letter()); window.open(url, "_blank", "noopener"); talk(outro.wa, [{ label: "Open it again", href: url, hot: true }, { label: "Call me instead", run: askPhone }], "cheer"); };
  const phoned = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), phone = cleanPhone(String(f.get("phone") ?? "")); if (!phone) return setWrong("Check the number. It should have 10 digits."); setWrong(""); who.current.phone = phone; who.current.trap = String(f.get("website") ?? ""); fx("tap"); setForm(""); talk(outro.when, callTimes.map((c) => ({ label: c.name, run: () => void send(c.name) })), "talk");
  };
  const send = async (time: string) => {
    const v = who.current; put([]);
    try { const r = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ "form-name": "signup", name: v.name, email: "", cafe: cafe.name, area: v.city, needs: [wish(), theirs()].filter(Boolean).join(". "), phone: v.phone, time, plan: planLine(), kind: v.kind, today: v.today, tables: v.tables, website: v.trap }) }); if (!r.ok) throw new Error(String(r.status)); setSent(true); fx("print"); talk(guide.formDone, [{ label: "Look around", run: around, hot: true }], "cheer"); }
    catch { talk(outro.failed, [{ label: "Try again", run: () => void send(time), hot: true }, { label: "WhatsApp us", href: whatsapp(letter()) }], "think"); }
  };

  /* Opening the cafe, and hearing from its screens */
  const fresh = useRef({ hear: (_: MessageEvent<Heard>) => {}, start: () => {} });
  useEffect(() => { fresh.current = {
    hear: (e) => {
      const m = e.data; if (e.origin !== location.origin || !m?.cafeos) return; const f = [...(box.current?.querySelectorAll("iframe") ?? [])].find((x) => x.contentWindow === e.source); if (!f) return; const me = f.dataset.screen as "guest" | "staff";
      if (m.cafeos === "here") { const api = (f.contentWindow as unknown as { cafe: Screen }).cafe; screens.current[me] = api; api.line(w.current!.line()); if (me === "staff") api.cookie("cafeos", "demo-owner"); here.up[me](); }
      if (m.cafeos === "at" && me === "staff" && front !== "guest") setFront(m.path!.startsWith("/app/kitchen") ? "kitchen" : "owner");
      if (m.cafeos === "leave") { left.current = true; setOut(kindOf(m.href!, m.file)); } if (m.cafeos === "print") setOut({ kind: "print" });
      if (m.cafeos === "open") { void screens.current.guest?.go(m.path!); setFront("guest"); }
      if (m.cafeos === "note") { setNote({ title: m.title!, body: m.body!, url: m.url!, to: m.to as "guest" | "owner" }); fx("bell"); clearTimeout(bell.current); bell.current = window.setTimeout(() => setNote(null), 5200); }
    },
    start: () => {
      const l = readLink(location.hash); who.current.name = l?.name || memo("guide-name");
      if (l) { who.current.kind = kinds[l.kind].label; now.current.quiet = l.quiet; setQuiet(l.quiet); void dress({ name: l.cafe, color: l.color, look: l.look, kind: l.kind }); if (l.quiet) return void evening(); return talk(intro.linked, [{ label: "Show me", run: () => void evening(), hot: true }], "wave"); }
      if (who.current.name || memo("guide-asked")) return askCafe(); setForm("name"); talk(`${greeting()} ${guide.hello}`, [], "wave");
    },
  }; });
  useEffect(() => {
    let bad = false; const x = openCafe((n) => { if (n.failed && !bad) { bad = true; broken.current = true; console.error(n.failed); talk(intro.old, [{ label: "Tell us about it", run: () => fresh.current.start(), hot: true }], "think"); } }, Promise.race([came.then, pause(4500)])); w.current = x; setWorld(x);
    const hear = (e: MessageEvent<Heard>) => fresh.current.hear(e), again = sound.again(), t = setTimeout(() => { if (!bad) fresh.current.start(); }, 350); addEventListener("message", hear); document.documentElement.classList.add("touring");
    return () => { clearTimeout(t); removeEventListener("message", hear); again(); x.stop(); hush(); document.documentElement.classList.remove("touring"); };
  }, [talk, came]);
  useEffect(() => { if (form === "cafe") mini.current?.look("sign", 1100); }, [form, has]);
  useEffect(() => { const big = innerWidth > 760; screens.current.guest?.wake(front === "guest" || big); screens.current.staff?.wake(front !== "guest" || big); }, [front, on]);
  useEffect(() => { // the keyboard takes room from the counter, never from her
    const v = visualViewport, fit = () => box.current?.style.setProperty("--tall", `${Math.round(v?.height ?? innerHeight)}px`); fit(); v?.addEventListener("resize", fit); addEventListener("resize", fit); return () => { v?.removeEventListener("resize", fit); removeEventListener("resize", fit); };
  }, []);
  useEffect(() => { // a long line rolls up as she reads it
    const p = words.current; if (!p || line?.beat === undefined || line.done || p.scrollHeight <= p.clientHeight + 2) return; const t = [...p.children].map((x) => setTimeout(() => { const e = x as HTMLElement; if (e.offsetTop - p.offsetTop + e.offsetHeight > p.scrollTop + p.clientHeight + 2) p.scrollTo({ top: e.offsetTop - p.offsetTop - e.offsetHeight, behavior: "smooth" }); }, parseFloat(delay(x)) * 1000)); return () => t.forEach(clearTimeout);
  }, [line?.say, line?.beat, line?.done]);

  const pick = paint ? "colour" as const : on && !view ? step?.part.steps[step.i]?.pick : undefined, scene: Scene = end || view === "ask" || view === "list" ? "off" : view === "sums" ? "sums" : view === "map" ? (spot ? "spot" : "map") : busy ? "night" : on ? "off" : "sign", talking = !!line && !line.done && line.mood !== "think" && line.beat !== undefined, p = paints[cafe.color], free = on && !end;
  const hear = () => { const v = !sound.on; sound.set(v); if (v && line) talk(line.line, line.does, line.mood === "idle" ? "talk" : line.mood); else if (!v) setLine((n) => n && { ...n, mood: "idle", done: true }); };
  const still = (v: boolean) => { now.current.quiet = v; setQuiet(v); if (v) { hush(); if (sound.on) sound.set(false); setLine((n) => n && { ...n, done: true, mood: "idle" }); } };
  return (
    <div className={`tr${on ? " on" : ""}${quiet ? " quiet" : ""}${form ? " asks" : ""}${scene === "off" ? "" : " dusk"}`} ref={box} style={{ "--main": p.main, "--deep": p.deep, "--page": p.page, "--mid": p.mid } as CSSProperties}>
      <header className="tr-top">
        <a className="tr-x" href="/" aria-label="Back to the website"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></a>
        {free ? <div className="tr-tabs" role="group" aria-label="What to look at">{has && <button type="button" className="tr-house" aria-label="Your cafe" aria-pressed={scene === "map" || scene === "spot" || scene === "sums"} onClick={() => open("map")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 11.500 12 4l8.500 7.500M6 9.800V20h12V9.800M10 20v-5.500h4V20" /></svg></button>}{(Object.keys(devices) as Device[]).map((d) => <button type="button" key={d} aria-pressed={!view && front === d} onClick={() => void look(d)}>{devices[d]}</button>)}</div> : <p className="tr-name">CafeOS</p>}
        <span className="tr-side">
          {!quiet && <button type="button" className={on ? "tr-i" : "tr-i wide"} aria-pressed={loud} aria-label={loud ? "Turn her voice off" : "Hear Anna"} onClick={hear}><svg viewBox="0 0 24 24" aria-hidden="true"><path className="full" d="M4 9v6h4l5 4.500v-15L8 9z" />{loud ? <path d="M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a7.800 7.800 0 0 1 0 11" /> : <path d="m16.500 9.500 5 5m0-5-5 5" />}</svg><span>{loud ? "Voice on" : "Hear her"}</span></button>}
          {free && <button type="button" className="tr-i" aria-expanded={view === "list"} aria-label="All parts" onClick={() => open("list")}><svg viewBox="0 0 24 24" aria-hidden="true"><path className="full" d="M4 5.500A1.500 1.500 0 0 1 5.500 4h3A1.500 1.500 0 0 1 10 5.500v3A1.500 1.500 0 0 1 8.500 10h-3A1.500 1.500 0 0 1 4 8.500zM14 5.500A1.500 1.500 0 0 1 15.500 4h3A1.500 1.500 0 0 1 20 5.500v3a1.500 1.500 0 0 1-1.500 1.500h-3A1.500 1.500 0 0 1 14 8.500zM4 15.500A1.500 1.500 0 0 1 5.500 14h3a1.500 1.500 0 0 1 1.500 1.500v3A1.500 1.500 0 0 1 8.500 20h-3A1.500 1.500 0 0 1 4 18.500zM14 15.500a1.500 1.500 0 0 1 1.500-1.500h3a1.500 1.500 0 0 1 1.500 1.500v3a1.500 1.500 0 0 1-1.500 1.500h-3a1.500 1.500 0 0 1-1.500-1.500z" /></svg><span>All parts</span></button>}
        </span>
      </header>
      <div className="tr-stage">
        {!on && !end && !has && <Sign cafe={cafe} />}
        {has !== false && <Careful fail={() => { mini.current = null; setHas(false); came.now(); if (now.current.view === "map" || now.current.view === "sums") open("list"); }}><SmallCafe cafe={cafe} kind={cafe.kind} scene={scene} seen={seen} want={want} sum={sum} spot={spot} open={(id) => void play(id)} back={() => open("map")} tap={tapped} counted={(n) => { const say = n >= 2000 ? sums.lots : sums.few; if (now.current.line?.line !== say && !now.current.quiet) talk(say, [{ label: "Done", run: () => open("map"), hot: true }], n >= 2000 ? "think" : "cheer"); }} up={(m) => { mini.current = m; setHas(!!m); came.now(); if (!m && (now.current.view === "map" || now.current.view === "sums")) open("list"); }} /></Careful>}
        {world && <Stage world={world} front={front} second={second} hidden={!on || !!end || !!view} cafe={cafe}>{note && <Buzz note={note} cafe={cafe.name} open={() => { const n = note; setNote(null); const g = n.to === "guest"; void screens.current[g ? "guest" : "staff"]?.go(n.url); setFront(g ? "guest" : "owner"); }} />}</Stage>}
        {end && !view && <PlanSlip plan={end} pay={pay} cafe={cafe} gone={numbers()?.gone ?? 0} set={(x, y) => { fx("print"); setEnd(x); setPay(y); }} sent={sent} />}
        {view === "list" && <List seen={seen} want={want} open={(id) => { fx("tap"); void play(id); }} quiet={quiet} hush={still} />}
        {view === "ask" && <Asks at={asked} ask={answer} />}
        {out && <Leaving out={out} close={() => setOut(null)} />}
      </div>
      {free && <p className="tr-note">Demo. Made-up orders, no real money.</p>}
      <section className="tr-anna" aria-label={`${guide.name}, ${guide.role.toLowerCase()}`}>
        {!quiet && <span className="tr-fig" aria-hidden="true"><Figure mood={line?.mood ?? "wave"} says={talking} /></span>}
        <div className="tr-say">
          {quiet && !form ? <p className={step && !view && step.part.steps[step.i].pick ? "tr-where slim" : "tr-where"}>{step && !view ? <><b>{step.part.name}</b> {step.i + 1} of {step.part.steps.length}</> : <b>{cafe.name}</b>}</p> : <p role="status" ref={words} key={`${line?.say}${line?.beat ?? "-"}`} className={line?.done ? "done" : undefined}>{line && spell(line)}</p>}
          {form === "name" && <form className="tr-ask" onSubmit={named}><input name="called" aria-label="Your first name" placeholder="Your name" autoComplete="given-name" maxLength={24} enterKeyHint="go" /><button className="hot">Say hi</button></form>}
          {form === "cafe" && <form className="tr-ask" onSubmit={housed}><input name="cafe" aria-label="Your cafe's name" placeholder="Your cafe's name" autoComplete="organization" maxLength={32} enterKeyHint="go" defaultValue={cafe.name} onChange={(e) => { setCafe({ ...cafe, name: e.target.value }); fx("note", e.target.value.length); }} /><button className="hot">That&rsquo;s it</button></form>}
          {form === "place" && <form className="tr-ask two" onSubmit={placed}><input name="city" aria-label="Your city" placeholder="City" autoComplete="address-level2" maxLength={60} required defaultValue={who.current.city} /><input name="tables" className="few" aria-label="How many tables" placeholder="Tables" inputMode="numeric" maxLength={3} defaultValue={who.current.tables} /><button className="hot">Next</button></form>}
          {form === "phone" && <form className="tr-ask" onSubmit={phoned} noValidate><input name="phone" type="tel" aria-label="Phone number" aria-invalid={!!wrong} placeholder="Phone number" autoComplete="tel" inputMode="tel" maxLength={18} defaultValue={who.current.phone} onChange={() => { if (wrong) setWrong(""); }} /><input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="hot">Next</button>{wrong ? <small role="alert">{wrong}</small> : <small>Only to contact you about CafeOS. <a href="/privacy">Privacy</a></small>}</form>}
          {!form && line && (line.does.length > 0 || pick) && <div className="tr-row" key={`${step?.part.id}${step?.i}${view}${line.does.map((d) => d.label).join()}`}>
            {pick === "colour" && <div className="tr-dots" role="group" aria-label="Your colour">{Object.entries(paints).map(([k, c]) => <button type="button" key={k} aria-label={c.name} aria-pressed={cafe.color === k} style={{ "--c": c.main } as CSSProperties} onClick={() => void wear({ color: k })} />)}</div>}
            {pick === "design" && <div className="tr-do" role="group" aria-label="Your design">{Object.entries(looks).map(([k, n]) => <button type="button" key={k} aria-pressed={cafe.look === k} onClick={() => void wear({ look: k })}>{n}</button>)}</div>}
            <div className={pick ? "tr-do last" : "tr-do"}>{line.does.map((d) => d.href ? <a key={d.label} className={d.hot ? "hot" : undefined} href={d.href} target="_blank" rel="noopener">{d.label}</a> : <button type="button" key={d.label} className={d.hot ? "hot" : undefined} onClick={() => { fx("tap"); d.run?.(); }}>{d.label}</button>)}{free && !view && !pick && !quiet && <button type="button" onClick={() => open("ask")}>Ask Anna</button>}</div>
          </div>}
        </div>
      </section>
    </div>
  );
}
