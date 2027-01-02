"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { callTimes, greetings, guide, plans, unnamed, type Mood } from "@/content/site";
import { asks, chapters, devices, first, intro, kinds, main, outro, own, parts, story, sums, type Act, type Device, type Kind, type Part, type Step, type Want } from "@/content/tour";
import { cleanName, cleanPhone, deal, rupees, whatsapp, type Pay } from "@/lib/logic";
import { forget, fx, hush, ready as fetchVoice, sound, speak } from "@/lib/sound";
import { kindFrom, usable, type Found, type Mark, type Own, type Reader } from "@/lib/own-menu";
import { FILES, frameOf, looks, openCafe, paints, readLink, slugOf, type Cafe, type Heard, type Screen, type World } from "@/lib/tour";
import { delay, Figure, spell } from "./figure";
import { Asks, Buzz, Choices, kindOf, Leaving, mark, MenuShot, numbers, PlanSlip, SAMPLE, Snap, Stage, Sums, Wall, type Choice, type Note, type Out, type Shot, type Spot } from "./tour-stage";

type Btn = { label: string; run?: () => void; href?: string; hot?: boolean; /** Always in the right corner. */ end?: boolean };
type Line = { line: string; say: string; mood: Mood; does: Btn[]; beat?: number; done?: boolean };
type Form = "" | "name" | "cafe" | "colour" | "kind" | "place" | "phone";
/** Meeting Anna, watching one order, looking around, and what it costs. */
type Phase = "hello" | "story" | "tour" | "price";
type Plan = Part["plan"];
const isPlan = (v: unknown): v is Plan => v === "starter" || v === "growth" || v === "pro";
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms)), greeting = () => { const h = new Date().getHours(); return greetings[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3]; };
const later = () => { let now!: () => void; const then = new Promise<void>((ok) => { now = ok; }); return { then, now }; };
const memo = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k) ?? ""; sessionStorage.setItem(k, v); } catch { /* a private window */ } return ""; };
/** Anna grows, shrinks and steps aside instead of jumping, where the browser can do that. */
const smooth = (f: () => void) => { if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return f(); document.startViewTransition(() => flushSync(f)).ready.catch(() => {}); }; // on a slow phone the browser may leave out the movement; the page still changes
const partOf = (id: string) => parts.find((p) => p.id === id)!, chapterOf = (id: string) => chapters.find((c) => c.parts.includes(id))!;

/** The guided demo. Anna asks for a name, a cafe, its colour and its kind. Then one order plays from the table to the money, and after that the visitor looks around with the menu at the bottom.
 * Every screen is the app itself, running in this browser on made-up orders (lib/tour.ts). Her words and what she points at are in content/tour.ts. */
export function Tour() {
  const [line, setLine] = useState<Line | null>(null), [form, setForm] = useState<Form>(""), [cafe, setCafe] = useState<Cafe>({ name: "", color: "orange", look: "bold", kind: "coffee" }), [world, setWorld] = useState<World | null>(null);
  const [phase, setPhase] = useState<Phase>("hello"), [scene, setScene] = useState(-2), [front, setFront] = useState<Device>("guest"), [second, setSecond] = useState(false), [asking, setAsking] = useState(false), [out, setOut] = useState<Out | null>(null), [note, setNote] = useState<Note | null>(null), [plan, setPlan] = useState<Plan>("starter"), [sent, setSent] = useState(false);
  const [pay, setPay] = useState<Pay>("yearly"), [seen, setSeen] = useState<string[]>([]), [want, setWant] = useState<Want | "">(""), [quiet, setQuiet] = useState(false), [step, setStep] = useState<{ part: Part; i: number } | null>(null), [wrong, setWrong] = useState(""), [asked, setAsked] = useState(-1), [choices, setChoices] = useState<Choice[] | null>(null), [paper, setPaper] = useState<HTMLCanvasElement | null>(null);
  const who = useRef({ name: "", today: "", city: "", tables: "", kind: "", phone: "", trap: "", by: "wa" as "wa" | "call" }), now = useRef({ cafe, want: "" as Want | "", seen: [] as string[], quiet: false, line: null as Line | null, step: null as { part: Part; i: number } | null, phase: "hello" as Phase, choices: null as Choice[] | null }), screens = useRef<{ guest?: Screen; staff?: Screen }>({}), run = useRef(0), eye = useRef(0), turn = useRef(0), late = useRef<number[]>([]), bell = useRef(0), left = useRef(false), dressed = useRef<Promise<unknown>>(Promise.resolve()), words = useRef<HTMLParagraphElement>(null), box = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null), broken = useRef(false), order = useRef({ id: "", number: 0, token: "" }), request = useRef(""), dish = useRef(""), two = useRef<Promise<void> | null>(null), w = useRef<World | null>(null), before = useRef<Line | null>(null);
  const [here] = useState(() => { const a = later(), b = later(); return { guest: a.then, staff: b.then, up: { guest: a.now, staff: b.now } }; }); // when each screen has said it is there
  const [shot, setShot] = useState<Shot | null>(null), file = useRef<HTMLInputElement>(null), marks = useRef<SVGSVGElement>(null), lines = useRef<Mark[]>([]), count = useRef<HTMLElement>(null), reader = useRef<Reader | null>(null), reading = useRef(false), theirMenu = useRef(false); // their own menu, from a photo
  const loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  useEffect(() => { now.current = { cafe, want, seen, quiet, line, step, phase, choices }; }, [cafe, want, seen, quiet, line, step, phase, choices]); // buttons she made a while ago must still see what is true now

  /* Her words. A new line waits until she has finished the one before it. */
  const soon = (ms: number, f: () => void) => { late.current.push(window.setTimeout(f, ms)); };
  const talk = useCallback((text: string, does: Btn[] = [], mood: Mood = "talk", then?: () => void) => {
    const me = ++turn.current, say = text.replace("{n}", who.current.name ? `, ${who.current.name}` : ""); late.current.forEach(clearTimeout); late.current = []; forget(); if (now.current.quiet) { setLine({ line: text, say, mood: "idle", does, done: true }); if (then) soon(300, then); return; }
    const show = (beat?: number) => { if (turn.current === me) setLine({ line: text, say, does, mood, beat }); }, over = () => { if (turn.current !== me) return; setLine((n) => n && { ...n, mood: "idle", done: true }); if (then) soon(450, () => { if (turn.current === me) then(); }); }, when = speak(unnamed(text), over, show);
    if (when === "later") return setLine((n) => (n ? { ...n, does } : { line: text, say, does, mood, beat: 0 })); show(when ? undefined : 0); if (!when) soon(Math.min(4200, 900 + say.length * 45), over);
  }, []);
  const put = (does: Btn[], mood?: Mood) => setLine((n) => n && { ...n, does, ...(mood && { mood }) });

  /* The screens */
  const fill = (t: string) => t.replace(/\{slug\}/g, slugOf(now.current.cafe.name)).replace(/\{token\}/g, order.current.token).replace(/\{order\}/g, String(order.current.number)).replace(/\{ask\}/g, request.current).replace(/\{dish\}/g, dish.current).replace(/\{last\}/g, () => { const d = new Date(Date.now() + 5.5 * 36e5); d.setUTCDate(0); return d.toISOString().slice(0, 7); });
  const halt = (keep = false) => { if (reading.current) { reading.current = false; reader.current?.stopReading(); } if (!keep) { setShot(null); lines.current = []; } run.current++; clearInterval(eye.current); screens.current.guest?.unpoint(); screens.current.staff?.unpoint(); setOut(null); setForm(""); setAsking(false); setChoices(null); setPaper(null); };
  const met = async (s: Step, scr: Screen) => { const d = s.done!; if (d.leave) return left.current; if (d.at) return scr.path().includes(d.at); if (d.has) return scr.has(fill(d.has)); return (await w.current!.sql(`select 1 from orders where id = $1 and (${fill(d.sql!)})`, [order.current.id])).length > 0; };
  const opened = async () => { let slow = true; const t = setTimeout(() => { if (slow) talk(intro.slow, [], "think"); }, 7000); await Promise.all([w.current!.ready, here.guest, dressed.current]); slow = false; clearTimeout(t); setSecond(true); if (innerWidth > 760) void here.staff.then(() => { if (screens.current.staff?.path() === "/") void screens.current.staff.go("/app/kitchen"); }); };
  /** Makes true what a scene or a step needs, and opens its page. */
  const ready = async (s: { on: Device; go?: string; first?: Step["first"] }, go: () => boolean): Promise<boolean> => {
    const W = w.current!, d = frameOf(s.on), f = s.first; if (d === "staff" || ["form", "asked", "offered", "agreed"].includes(f ?? "")) await here.staff; if (!go()) return true; const staff = screens.current.staff!, scr = screens.current[d]!, C = now.current.cafe;
    if (s.first === "regular") await W.regular(screens.current.guest!, C); if (s.first === "home") W.home(screens.current.guest!, C.name); if (s.first === "cook" || s.first === "pay") order.current = await W.wants(s.first); else { const o = await W.newest(); if (o) order.current = o; } if (s.first === "packed") await W.packed(order.current.id);
    try { if (f === "bare" && !(await staff.bare())) return false; if (f === "week") dish.current = await staff.week(); if (f === "form") W.form(screens.current.guest!, C.name, staff.company); if (f === "asked" || f === "offered" || f === "agreed") request.current = (await staff.office(f)).token; if (f === "second") await (two.current = staff.second()); }
    catch (e) { console.error(e); } // the page still opens, with what is there
    if (go() && s.go && (scr.path() !== fill(s.go) || s.first || scr.has("dialog[open]"))) await scr.go(fill(s.go)); if (go()) setFront(s.on); return true;
  };
  /** The second outlet is there only while it is being shown, because everything else is about one cafe. */
  const apart = () => { const made = two.current, S = screens.current.staff; if (!made || !S) return; two.current = null; dressed.current = Promise.allSettled([dressed.current, made]).then(async () => { await S.alone(); await S.go("/app/today"); }).catch((e) => console.error(e)); };
  /** Taps, slides and turns pages for the visitor. */
  const act = async (acts: Act[], on: Device, go: () => boolean) => { let scr = screens.current[frameOf(on)]!, there = false; for (const [i, [what, arg]] of acts.entries()) { if (!go()) return; if (there) { there = false; continue; } if (what === "wait") await pause(arg); else if (what === "paper") { const c = box.current?.querySelector<HTMLIFrameElement>("iframe[data-screen=staff]")?.contentDocument?.querySelector<HTMLCanvasElement>("dialog[open] canvas"); if (c?.width) { fx("print"); setPaper(c); } } else if (what === "on") { await here.staff; scr = screens.current[frameOf(arg)]!; const after = acts[i + 1]; if (after?.[0] === "go") { await scr.go(fill(after[1])); there = true; } if (!go()) return; setFront(arg); await pause(350); } // the page opens first, so the last one is never seen again
      else { await scr[what](fill(arg)); await pause(120); } } };

  /** One order, from the table to the money. One scene for each word in the menu. */
  const tell = async (line = intro.opening): Promise<void> => {
    halt(line !== intro.opening); apart(); if (broken.current) return finish(); const me = run.current, go = () => me === run.current, skip: Btn[] = [{ label: "Skip this", run: chat }], up = later(); setStep(null); setPhase("hello"); setScene(-1); talk(line, skip, "cheer", up.now); await opened(); await here.staff; if (go()) await ready(story[0], go); await up.then;
    for (const [i, s] of story.entries()) { if (!go()) return; if (i) await ready(s, go); if (!go()) return; if (i) setScene(i); else smooth(() => { setShot(null); setPhase("story"); setScene(0); }); const said = later(); talk(s.say, skip, "talk", said.now); if (story[i + 1]) fetchVoice(story[i + 1].say); await Promise.all([act(s.act, s.on, go), said.then]); } if (go()) chat();
  };
  const chat = () => {
    halt(); apart(); if (broken.current) return finish(); if (screens.current.staff?.has("dialog[open]")) void screens.current.staff.go("/app/today"); talk(intro.today.say); const picks: Choice[] = intro.today.picks.map((p) => ({ label: p.label, run: () => { who.current.today = p.label; talk(p.say); setChoices(intro.wants.map((x) => ({ label: x.label, run: () => { now.current.want = x.id; setWant(x.id); void play(first[x.id][0]); } }))); } })); smooth(() => { setPhase("story"); setScene(story.length); setChoices(picks); });
  };

  /** One step of one part: opens the page, says the line, points, and moves on by itself when the visitor has done it. */
  const play = async (id: string, i = 0): Promise<void> => {
    if (broken.current) return finish(); const q = now.current.choices, asks = !!q || now.current.phase === "hello"; halt(); if (id !== "outlets") apart(); if (q) setChoices(q); const me = run.current, go = () => me === run.current, part = partOf(id), s = part.steps[i]; await opened(); if (!go()) return; const show = () => { setChoices(null); setPhase("tour"); setStep({ part, i }); }; if (asks) smooth(show); else show(); setSeen((x) => (x.includes(id) ? x : [...x, id])); left.current = false;
    if (!s.sheet && !(await ready(s, go))) return go() ? play(id, i + 2) : undefined; if (!go()) return; /* it stays behind when we don't know what goes into any of their dishes */ const scr = screens.current[frameOf(s.on)]!, last = i === part.steps.length - 1, next = () => void play(id, i + 1); if (s.see) void pause(s.go ? 1750 : 450).then(() => { if (go()) scr.scroll(fill(s.see!)); }); if (s.auto) void pause(1000).then(() => act(s.auto!, s.on, go));
    const on1 = last ? onward(part) : [{ label: "Next", run: next, hot: true }, cost];
    if (s.sheet === "menu") return talk(s.say, [{ label: "Show me", run: () => void fetch(SAMPLE.url).then((r) => r.blob()).then((b) => { if (go()) void photo([b], true); }, () => go() && sorry(own.never, false)), hot: true }, { ...onward(part)[0], label: "Skip", hot: false }, cost]);
    talk(s.say, s.done ? [{ label: "Show me", run: () => void act(s.show ?? [], s.on, go), hot: true }, { label: "Skip", run: last ? () => put(on1) : next }, cost] : on1, s.point ? "point" : "talk"); const after = part.steps[i + 1]?.say; if (after) fetchVoice(after);
    if (!s.done) return; const things = now.current.quiet ? [] : [s.point ?? []].flat().map(fill), from = performance.now(); let busy = false, at = "";
    eye.current = window.setInterval(async () => {
      if (busy || !go()) return; busy = true; const thing = performance.now() - from > (s.wait ?? 340) && things.findLast((x) => scr.has(x)); if (thing && thing !== at) { at = thing; void scr.point(thing); } for (const [field, text] of s.fill ?? []) if (scr.value(field) === "") await scr.type(field, text); const ok = await met(s, scr).catch(() => false); busy = false; if (!ok || !go()) return;
      clearInterval(eye.current); scr.unpoint(); fx("sparkle"); if (last || s.stay) return put(on1, "cheer"); put([], "cheer"); await pause(900); if (go()) next();
    }, 260);
  };
  /** The price is one tap away from every step, in the same corner. */
  const cost: Btn = { label: "Price", run: () => finish(), end: true };
  /** After a part: what follows by itself, then what they asked for, then the rest. Someone who opened a smaller part first goes on to its neighbours. */
  const onward = (part: Part): Btn[] => {
    const been = now.current.seen, fresh1 = (x: string) => x !== part.id && !been.includes(x), path = [...(part.then ? [part.then] : []), ...(now.current.want ? first[now.current.want] : []), ...main], near = chapterOf(part.id).parts, next = [...(path.includes(part.id) ? [] : near.slice(near.indexOf(part.id) + 1)), ...path].find(fresh1);
    return next ? [{ label: `Next: ${partOf(next).tab}`, run: () => void play(next), hot: true }, cost] : [{ label: "See the price", run: () => finish(), hot: true }];
  };
  const chapter = (id: string) => { const c = chapters.find((x) => x.id === id)!; fx("flip"); void play(c.parts.find((x) => !now.current.seen.includes(x)) ?? c.parts[0]); };
  /** Ready questions, over the screens. */
  const ask = () => { if (asking) return shut(); fx("flip"); before.current = now.current.line; setAsked(-1); setAsking(true); talk(guide.askMore, [{ label: "Ask something else", href: whatsapp("Hi CafeOS, I have a question.") }, { label: "Done", run: shut, hot: true }]); };
  const answer = (i: number) => { setAsked(i); fx("tap"); talk(asks[i].a, [{ label: "Ask something else", href: whatsapp("Hi CafeOS, I have a question. ") }, { label: "Done", run: shut, hot: true }], "talk"); };
  const shut = () => { forget(); const was = before.current; turn.current++; late.current.forEach(clearTimeout); setAsking(false); if (was) setLine({ ...was, mood: "idle", done: true }); };
  const dress = (c: Partial<Cafe>) => { const C = { ...now.current.cafe, ...c }, W = w.current!, other = "kind" in c; now.current.cafe = C; setCafe(C); dressed.current = dressed.current.then(async () => { if (other) await W.menu(C.kind); await Promise.all([W.dress(C), W.owner(who.current.name)]); }); return dressed.current; };
  /** Their own dishes, on everything. */
  const serve = (list: Own[]) => { const kind = kindFrom(list), other = kind !== now.current.cafe.kind, C = { ...now.current.cafe, kind }, W = w.current!; now.current.cafe = C; setCafe(C); dressed.current = dressed.current.then(async () => { try { if (other) await W.menu(kind); await W.own(list); } catch (e) { console.error(e); } await Promise.all([W.dress(C), W.owner(who.current.name)]); for (const x of [screens.current.guest, screens.current.staff]) if (x && x.path() !== "/") await x.go(x.path()); }); return dressed.current; }; // what is open shows the old dishes
  const wear = async (look: string) => { fx("note", Object.keys(looks).indexOf(look) + 1); await dress({ look }); await screens.current.guest?.again(); };

  /* The questions she asks */
  const askCafe = () => { smooth(() => setForm("cafe")); talk(intro.cafe, [], "talk"); };
  const named = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const n = cleanName(String(new FormData(e.currentTarget).get("called") ?? "")); fx("tap"); if (n) { who.current.name = n; memo("guide-name", n); } memo("guide-asked", "1"); askCafe(); };
  const housed = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const n = String(new FormData(e.currentTarget).get("cafe") ?? "").replace(/\s+/g, " ").trim().slice(0, 32) || "Your Cafe"; (document.activeElement as HTMLElement | null)?.blur(); fx("bell"); now.current.cafe = { ...now.current.cafe, name: n }; setCafe(now.current.cafe);
    const q = new URLSearchParams(location.search), to = q.get("plan"); if (q.get("pay") === "monthly") setPay("monthly"); if (isPlan(to)) { void dress({}); return finish(to); } smooth(() => setForm("colour")); talk(intro.colour, [], "cheer");
  };
  const painted = () => { fx("tap"); smooth(() => { setShot(null); setForm("kind"); }); talk(intro.kind); };
  const chosen = (k: Kind) => { fx("sparkle"); who.current.kind = kinds[k].label; void dress({ kind: k }); void tell(); };

  /* Their own menu, from a photo. It is the app's own reader, and the photo never leaves this browser. */
  const fetchReader = async () => (reader.current ??= (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${location.origin}${FILES}read/reader.js`)) as Reader);
  const snap = () => { fx("tap"); void fetchReader().then((r) => r.warmReader()).catch(() => {}); file.current?.click(); }; // the reader is fetched while they take the photo
  const sorry = (say: string, asked: boolean) => { halt(); if (asked) { smooth(() => { setShot(null); setForm("kind"); }); return talk(say, [], "think"); } const p = partOf("mine"); setStep({ part: p, i: 0 }); talk(say, [...(say === own.never ? [] : [{ label: own.again, run: snap, hot: true }]), { ...onward(p)[0], label: "Skip" }, cost], "think"); };
  const photo = async (files: Blob[], ours = false) => {
    if (broken.current || !files.length) return; const from = performance.now(), asked = now.current.phase === "hello"; halt(true); lines.current = []; reading.current = true; const me = run.current, go = () => me === run.current, said = later();
    try {
      const url = ours ? SAMPLE.url : URL.createObjectURL(files[0]), first = new Image(); first.src = url; await first.decode().catch(() => { throw new Error("photo"); }); if (!go()) return; fx("flip");
      const show = () => { setForm(""); setChoices(null); setShot({ url, w: first.naturalWidth, h: first.naturalHeight, all: 0, ours }); }; if (asked) smooth(show); else { setPhase("tour"); setStep({ part: partOf("mine"), i: 0 }); show(); }
      talk(own.reading, [{ label: own.stop, run: () => { halt(); if (asked) painted(); else void play("mine"); } }], "think", said.now); fetchVoice(asked ? own.done : partOf("mine").steps[1].say);
      const R = await fetchReader(), found: Found[] = [];
      for (const f of files.slice(0, 6)) {
        if (!go()) return; lines.current = []; const p = await R.readPage(f, {
          start: (q) => { if (go()) setShot({ url: ours ? SAMPLE.url : q.url, w: q.width, h: q.height, all: q.all, ours }); },
          line: (l, n) => { if (!go()) return; if (l.text.trim()) { lines.current.push(l); mark(marks.current, l); } if (count.current) count.current.textContent = String(n); },
        }); if (!go()) return; found.push(...R.menuFrom(p.lines, p.width, p.height).dishes);
      }
      reading.current = false; R.stopReading(); const list = usable(found, R.isMeat), parts = new Set(list.map((d) => d.section)).size, secs = Math.round((performance.now() - from) / 1000); if (list.length < 4) return sorry(own.blurry, asked);
      fx("sparkle"); setShot((x) => x && { ...x, found: `${list.length} dishes in ${parts === 1 ? "one section" : `${parts} sections`}${secs < 100 ? `, read in ${secs} seconds` : ""}` }); setSeen((x) => (x.includes("mine") ? x : [...x, "mine"]));
      if (!ours || !theirMenu.current) { if (!ours) { theirMenu.current = true; who.current.kind = `Own menu from a photo, ${list.length} dishes`; } await serve(list); } await said.then; if (!go()) return; await pause(700); if (!go()) return; // our sample never takes the place of their own
      if (asked) void tell(own.done); else void play("mine", 1);
    } catch (e) { if (!go()) return; const mess = (e as Error).message; if (mess !== "photo") console.error(e); sorry(mess === "photo" ? own.blurry : own.never, asked); }
  };

  /* The end: the price, then WhatsApp or a call */
  const finish = (to?: Plan) => { const was = now.current.choices; halt(); apart(); setSent(false); if (was || now.current.phase === "hello") smooth(() => { setStep(null); setPhase("price"); }); else { setStep(null); setPhase("price"); } const p = to ?? (parts.filter((x) => x.plan === "pro" && now.current.seen.includes(x.id)).length > 1 ? "pro" : now.current.want === "guests" ? "growth" : "starter"); setPlan(p); fx("print"); talk(to ? outro.direct : outro[p], enough(), "cheer", () => { if (!to) talk(outro.ask, enough(), "talk"); }); };
  const enough = (): Btn[] => [{ label: "WhatsApp us", run: () => place("wa"), hot: true }, { label: "Call me", run: () => place("call") }, ...(now.current.seen.length || who.current.today ? [] : [{ label: "Show me first", run: around }])]; // the menu below is there for everyone who has already looked
  const around = () => { if (now.current.seen.length || who.current.today) void play(main.find((x) => !now.current.seen.includes(x)) ?? "site"); else void tell(); };
  const place = (by: "wa" | "call") => { who.current.by = by; setForm("place"); setWrong(""); talk(outro.place, [], "talk"); };
  const planLine = () => { const p = plans.find((x) => x.id === plan)!; return pay === "yearly" ? `${p.name}, yearly, ${rupees(deal(p.price).year)}` : `${p.name}, monthly by autopay, ${rupees(p.price)}`; }, wish = () => intro.wants.find((x) => x.id === want)?.label ?? "";
  const theirs = () => { const n = numbers(); return n ? `${n.bills} bills a day, about ${rupees(n.each)} each, ${n.share}% through delivery apps` : ""; };
  const letter = () => { const v = who.current; return ["Hi CafeOS, I'd like it for my cafe.", v.name && `Name: ${v.name}`, `Cafe: ${[cafe.name, v.city].filter(Boolean).join(", ")}`, v.kind && `Kind: ${v.kind}`, v.tables && `Tables: ${v.tables}`, v.today && `Now: ${v.today}`, theirs() && `Numbers: ${theirs()}`, wish() && `First: ${wish()}`, `Plan: ${planLine()}`].filter(Boolean).join("\n"); };
  const askPhone = () => { who.current.by = "call"; setForm("phone"); talk(outro.phone, [], "talk"); };
  const placed = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); who.current.city = String(f.get("city") ?? "").trim().slice(0, 60); who.current.tables = String(f.get("tables") ?? "").replace(/\D/g, "").slice(0, 3); fx("tap"); if (who.current.by === "call") return askPhone(); setForm(""); const url = whatsapp(letter()); window.open(url, "_blank", "noopener"); talk(outro.wa, [{ label: "Open it again", href: url, hot: true }, { label: "Call me instead", run: askPhone }], "cheer"); };
  const phoned = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), phone = cleanPhone(String(f.get("phone") ?? "")); if (!phone) return setWrong("Check the number. It should have 10 digits."); setWrong(""); who.current.phone = phone; who.current.trap = String(f.get("website") ?? ""); fx("tap"); setForm(""); talk(outro.when, [], "talk"); setChoices(callTimes.map((c) => ({ label: c.name, run: () => void send(c.name) })));
  };
  const send = async (time: string) => {
    const v = who.current; put([]); setChoices(null);
    try { const r = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ "form-name": "signup", name: v.name, email: "", cafe: cafe.name, area: v.city, needs: [wish(), theirs()].filter(Boolean).join(". "), phone: v.phone, time, plan: planLine(), kind: v.kind, today: v.today, tables: v.tables, website: v.trap }) }); if (!r.ok) throw new Error(String(r.status)); setSent(true); fx("print"); talk(guide.formDone, [{ label: "Look around", run: around, hot: true }], "cheer"); }
    catch { talk(outro.failed, [{ label: "Try again", run: () => void send(time), hot: true }, { label: "WhatsApp us", href: whatsapp(letter()) }], "think"); }
  };

  /* Opening the cafe, and hearing from its screens */
  const fresh = useRef({ hear: (_: MessageEvent<Heard>) => {}, start: () => {} });
  useEffect(() => { fresh.current = {
    hear: (e) => {
      const m = e.data; if (e.origin !== location.origin || !m?.cafeos) return; const f = [...(box.current?.querySelectorAll("iframe") ?? [])].find((x) => x.contentWindow === e.source); if (!f) return; const me = f.dataset.screen as "guest" | "staff";
      if (m.cafeos === "here") { const api = (f.contentWindow as unknown as { cafe: Screen }).cafe; screens.current[me] = api; api.line(w.current!.line()); if (me === "staff") { api.cookie("cafeos", "demo-owner"); plain(f.contentDocument!); } here.up[me](); }
      if (m.cafeos === "at" && me === "staff" && front !== "guest") setFront(m.path!.startsWith("/app/kitchen") ? "kitchen" : "owner");
      if (m.cafeos === "leave") { left.current = true; setOut(kindOf(m.href!, m.file)); } if (m.cafeos === "print") setOut({ kind: "print" });
      if (m.cafeos === "open") { void screens.current.guest?.go(m.path!); setFront("guest"); }
      if (m.cafeos === "note") { setNote({ title: m.title!, body: m.body!, url: m.url!, to: m.to as "guest" | "owner" }); fx("bell"); clearTimeout(bell.current); bell.current = window.setTimeout(() => setNote(null), 4200); }
    },
    start: () => {
      const l = readLink(location.hash); who.current.name = l?.name || memo("guide-name");
      if (l) { who.current.kind = kinds[l.kind].label; now.current.quiet = l.quiet; setQuiet(l.quiet); void dress({ name: l.cafe, color: l.color, look: l.look, kind: l.kind }); if (l.quiet) return void play("order"); return talk(intro.linked, [{ label: "Show me", run: () => void tell(), hot: true }, { label: "Use my own menu", run: snap }], "wave"); }
      if (who.current.name || memo("guide-asked")) return askCafe(); setForm("name"); talk(`${greeting()} ${guide.hello}`, [], "wave");
    },
  }; });
  useEffect(() => {
    let bad = false; const x = openCafe((n) => { if (n.failed && !bad) { bad = true; broken.current = true; console.error(n.failed); talk(intro.old, [{ label: "Tell us about it", run: () => finish(), hot: true }], "think"); } }); w.current = x; setWorld(x);
    const hear = (e: MessageEvent<Heard>) => fresh.current.hear(e), again = sound.again(), t = setTimeout(() => { if (!bad) fresh.current.start(); }, 350); addEventListener("message", hear); document.documentElement.classList.add("touring");
    return () => { clearTimeout(t); removeEventListener("message", hear); again(); x.stop(); hush(); document.documentElement.classList.remove("touring"); };
  }, [talk]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const big = innerWidth > 760; screens.current.guest?.wake(front === "guest" || big); screens.current.staff?.wake(front !== "guest" || big); }, [front, phase]);
  useEffect(() => { // the keyboard takes room from the screens, never from her
    const v = visualViewport, fit = () => box.current?.style.setProperty("--tall", `${Math.round(v?.height ?? innerHeight)}px`); fit(); v?.addEventListener("resize", fit); addEventListener("resize", fit); return () => { v?.removeEventListener("resize", fit); removeEventListener("resize", fit); };
  }, []);
  useEffect(() => { // a long line rolls up as she reads it
    const p = words.current; if (!p || line?.beat === undefined || line.done || p.scrollHeight <= p.clientHeight + 2) return; const t = [...p.children].map((x) => setTimeout(() => { const e = x as HTMLElement; if (e.offsetTop - p.offsetTop + e.offsetHeight > p.scrollTop + p.clientHeight + 2) p.scrollTo({ top: e.offsetTop - p.offsetTop - e.offsetHeight, behavior: "smooth" }); }, parseFloat(delay(x)) * 1000)); return () => t.forEach(clearTimeout);
  }, [line?.say, line?.beat, line?.done]);
  useEffect(() => { const r = row.current, b = r?.querySelector<HTMLElement>("[aria-current]"); if (r && b) r.scrollTo({ left: b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }, [step?.part.id]);

  const p = paints[cafe.color], s = step?.part.steps[step.i], talking = !!line && !line.done && line.mood !== "think" && line.beat !== undefined, at = phase === "story" ? Math.min(scene, chapters.length - 1) : step && phase === "tour" ? chapters.indexOf(chapterOf(step.part.id)) : -1, covered = phase === "price" || phase === "hello" || asking || !!choices || !!shot || (phase === "tour" && !!s?.sheet), told = phase === "story" ? story[scene] : undefined, spot: Spot = phase === "price" || shot || (phase === "tour" && s?.sheet) ? "table" : front === "kitchen" ? "kitchen" : front === "owner" ? "counter" : (told ? told.at : step?.part.at) ?? "table", phone = (phase === "tour" && step?.part.who) || devices.guest, big = (phase === "hello" && !shot) || !!choices; // when she asks something she is large, when she shows something she makes room
  const hear = () => { const v = !sound.on; sound.set(v); if (v && line) talk(line.line, line.does, line.mood === "idle" ? "talk" : line.mood); else if (!v) setLine((n) => n && { ...n, mood: "idle", done: true }); };
  const said = <p role="status" ref={words} key={`${line?.say}${line?.beat ?? "-"}`} className={line?.done ? "done" : undefined}>{line && spell(line)}</p>;
  const does = line && line.does.length > 0 && !form && <div className="tr-do" key={line.does.map((d) => d.label).join()}>{line.does.map((d) => d.href ? <a key={d.label} className={d.hot ? "hot" : undefined} href={d.href} target="_blank" rel="noopener">{d.label}</a> : <button type="button" key={d.label} className={d.hot ? "hot" : d.end ? "end" : undefined} onClick={() => { fx("tap"); d.run?.(); }}>{d.label}</button>)}</div>;
  return (
    <div className={`tr${quiet ? " quiet" : ""}`} data-at={phase} data-c={big || phase === "price" || at < 0 ? undefined : chapters[at].id} data-asks={big || undefined} ref={box} style={{ "--main": p.main, "--deep": p.deep, "--page": p.page, "--mid": p.mid } as CSSProperties}>
      <input ref={file} className="tr-file" type="file" accept="image/*" multiple tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; void photo(f); }} />
      <header className="tr-top">
        <a className="tr-x" href="/" aria-label="Back to the website"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></a>
        {phase === "tour" && step && !choices ? <div className="tr-tabs" key={chapterOf(step.part.id).id} onScroll={(e) => e.currentTarget.toggleAttribute("data-moved", e.currentTarget.scrollLeft > 4)} ref={row} role="group" aria-label={chapterOf(step.part.id).name}>{chapterOf(step.part.id).parts.map((id) => <button type="button" key={id} aria-current={!asking && id === step.part.id ? "true" : undefined} className={seen.includes(id) ? "seen" : undefined} onClick={() => { fx("tap"); void play(id); }}>{partOf(id).tab}</button>)}</div> : phase === "price" && !sent && !big ? <div className="tr-tabs" key="plans" role="group" aria-label="Plan">{plans.map((x) => <button type="button" key={x.id} aria-current={x.id === plan ? "true" : undefined} onClick={() => { fx("print"); if (isPlan(x.id)) setPlan(x.id); }}>{x.name}</button>)}</div> : <p className="tr-where">{phase === "story" && !big ? (told && (told.on === front || paper) ? told.where : devices[front]) : "CafeOS"}</p>}
        {!quiet && <button type="button" className={big ? "tr-i wide" : "tr-i"} aria-pressed={loud} aria-label={loud ? "Turn her voice off" : "Hear Anna"} onClick={hear}><svg viewBox="0 0 24 24" aria-hidden="true"><path className="full" d="M4 9v6h4l5 4.500v-15L8 9z" />{loud ? <path d="M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a7.800 7.800 0 0 1 0 11" /> : <path d="m16.500 9.500 5 5m0-5-5 5" />}</svg><span>{loud ? "Voice on" : "Hear her"}</span></button>}
        {quiet && <button type="button" className="tr-i word" onClick={() => { fx("tap"); now.current.quiet = false; setQuiet(false); if (line) talk(line.line, line.does); }}>Bring Anna back</button>}
      </header>
      <div className="tr-stage">
        {world && <Stage world={world} front={front} spot={spot} paper={paper} lead={phase === "story" ? 1250 : 700} where={told?.on === front ? told.where : front === "guest" ? phone : devices[front]} phone={phone} second={second} hidden={covered} cafe={cafe} foot={phase === "tour" && s?.pick === "design" && !asking ? <div className="tr-looks" role="group" aria-label="Your design">{Object.entries(looks).map(([k, n]) => <button type="button" key={k} aria-pressed={cafe.look === k} onClick={() => void wear(k)}>{n}</button>)}</div> : undefined}>{note && !covered && <Buzz note={note} cafe={cafe.name} open={() => { const n = note; setNote(null); const g = n.to === "guest"; void screens.current[g ? "guest" : "staff"]?.go(n.url); setFront(g ? "guest" : "owner"); }} />}</Stage>}
        {phase === "price" && !asking && <PlanSlip plan={plan} pay={pay} cafe={cafe} gone={numbers()?.gone ?? 0} set={(y) => { fx("print"); setPay(y); }} sent={sent} />}
        {(shot || (phase === "tour" && s?.sheet === "menu")) && !asking && !choices && <MenuShot shot={shot} marks={marks} lines={lines} count={count} take={snap} />}
        {phase === "tour" && s?.sheet === "sums" && !asking && <Sums kind={cafe.kind} done={(n) => { const say = n >= 4000 ? sums.lots : sums.few; if (now.current.line?.line !== say && !now.current.quiet) talk(say, onward(step!.part), n >= 4000 ? "think" : "cheer"); }} />}
        {asking && <Asks at={asked} ask={answer} hush={() => { now.current.quiet = true; setQuiet(true); if (sound.on) sound.set(false); shut(); }} />}
        {out && <Leaving out={out} close={() => setOut(null)} />}
      </div>
      {big ? (
        <section className={`tr-hello${choices ? " pick" : ""}`} aria-label={`${guide.name}, ${guide.role.toLowerCase()}`}>
          <Wall cafe={cafe} opening={phase === "hello" && (scene === -1 || quiet)} />
          <div className="tr-words">{said}
            {form === "name" && <form className="tr-ask" onSubmit={named}><input name="called" aria-label="Your first name" placeholder="Your name" autoComplete="given-name" maxLength={24} enterKeyHint="go" /><button className="hot">Say hi</button></form>}
            {form === "cafe" && <form className="tr-ask" onSubmit={housed}><input name="cafe" aria-label="Your cafe's name" placeholder="Your cafe's name" autoComplete="organization" maxLength={32} enterKeyHint="go" defaultValue={cafe.name} onChange={(e) => { setCafe({ ...cafe, name: e.target.value }); fx("note", e.target.value.length); }} /><button className="hot">That&rsquo;s it</button></form>}
            {form === "colour" && <><div className="tr-dots" role="group" aria-label="Your colour">{Object.entries(paints).map(([k, c], i) => <button type="button" key={k} aria-label={c.name} aria-pressed={cafe.color === k} style={{ "--c": c.main } as CSSProperties} onClick={() => { fx("note", i + 1); now.current.cafe = { ...now.current.cafe, color: k }; setCafe(now.current.cafe); }} />)}</div><div className="tr-do"><button type="button" className="hot" onClick={painted}>This one</button></div></>}
            {form === "kind" && <Snap take={snap} />}{form === "kind" && <ul className="tr-kinds">{(Object.keys(kinds) as Kind[]).map((k) => <li key={k}><button type="button" onClick={() => chosen(k)}><img src={`/demo/cut/${kinds[k].stand[0]}.webp`} alt="" width={160} height={160} /><b>{kinds[k].label}</b></button></li>)}</ul>}
            {choices && <Choices of={choices} />}
            {does}
          </div>
          <span className="tr-fig" aria-hidden="true"><Figure mood={line?.mood ?? "wave"} says={talking} /></span>
        </section>
      ) : (
        <section className="tr-anna" aria-label={`${guide.name}, ${guide.role.toLowerCase()}`}>
          {!quiet && <button type="button" className="tr-fig" aria-label="Ask Anna a question" aria-expanded={asking} onClick={ask}><Figure mood={line?.mood ?? "idle"} says={talking} /><b>Ask me</b></button>}
          <div className="tr-words">
            {quiet && !form ? <p className="tr-part">{step ? step.part.name : cafe.name}</p> : said}
            {form === "place" && <form className="tr-ask two" onSubmit={placed}><input name="city" aria-label="Your city" placeholder="City" autoComplete="address-level2" maxLength={60} required defaultValue={who.current.city} /><input name="tables" aria-label="How many tables" placeholder="Tables" inputMode="numeric" maxLength={3} defaultValue={who.current.tables} /><button className="hot">Next</button></form>}
            {form === "phone" && <form className="tr-ask" onSubmit={phoned} noValidate><input name="phone" type="tel" aria-label="Phone number" aria-invalid={!!wrong} placeholder="Phone number" autoComplete="tel" inputMode="tel" maxLength={18} defaultValue={who.current.phone} onChange={() => { if (wrong) setWrong(""); }} /><input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="hot">Next</button>{wrong ? <small role="alert">{wrong}</small> : <small>Only to contact you about CafeOS. <a href="/privacy">Privacy</a></small>}</form>}
            {does}
          </div>
        </section>
      )}
      {phase !== "hello" && <nav className="tr-menu" aria-label="What to see" style={{ "--at": at } as CSSProperties}>{chapters.map((c, i) => <button type="button" key={c.id} aria-current={at === i ? "true" : undefined} className={phase === "story" && i <= at ? "told" : undefined} onClick={() => chapter(c.id)}>{c.name}</button>)}</nav>}
    </div>
  );
}
/** On a phone the demo's own menu is enough, so the app's bar at the bottom makes room for the page. */
function plain(d: Document) { const s = d.createElement("style"); s.textContent = "@media (max-width: 48rem) { .nv-main { display: none !important; } .shell { --bar: 0rem !important; } }"; d.head.append(s); }
