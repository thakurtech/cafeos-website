import { kinds, type Device, type Kind } from "../content/tour.ts";
import { arrange, type Own } from "./own-menu.ts";

/** The engine behind the guided demo: the sample cafe's database, running in the visitor's browser, and the screens that share it.
 * The files in public/demo/ are the real app, bundled by `demo/build.mjs` in the app's repo. Nothing the visitor does here leaves their browser. */
export type Cafe = { name: string; color: string; look: string; kind: Kind };
export type Screen = {
  go(to: string): Promise<void>; back(): void; again(): Promise<void>; path(): string; wake(on: boolean): void; cookie(k: string, v: string): void; line(p: MessagePort): void; keep(k: string, v: unknown): void; recall(k: string): unknown;
  point(what: string): Promise<boolean>; unpoint(): void; has(what: string): boolean; tap(what: string): Promise<boolean>; maybe(what: string): Promise<boolean>; slide(what: string): Promise<boolean>; scroll(what: string): void; value(what: string): string | null; type(what: string, text: string): Promise<boolean>;
  /** Stock, office orders and a second outlet, set up with the app's own code (demo/pro.ts in the app's repo). Only on the staff's screen. */
  bare(): Promise<boolean>; week(): Promise<string>; office(want: "asked" | "offered" | "agreed"): Promise<{ token: string; number: number }>; second(): Promise<void>; alone(): Promise<void>; company: object;
};
export type Order = { id: string; number: number; token: string; status: string; pay: string };
export const FILES = "/demo/";
export const paints: Record<string, { name: string; main: string; deep: string; page: string; mid: string }> = {
  orange: { name: "Orange", main: "#d2400d", deep: "#a93209", page: "#f6ede8", mid: "#f8b79a" }, green: { name: "Green", main: "#1f6b45", deep: "#154d31", page: "#eaf1ec", mid: "#a8d4b8" }, plum: { name: "Plum", main: "#85305f", deep: "#632246", page: "#f4ecf1", mid: "#e2b3cf" },
  blue: { name: "Blue", main: "#2453a6", deep: "#193d7d", page: "#eaeff7", mid: "#afc7ef" }, brown: { name: "Brown", main: "#7d4720", deep: "#5d3416", page: "#f3ede6", mid: "#dfc0a2" }, black: { name: "Black", main: "#23272a", deep: "#0f1213", page: "#edeeee", mid: "#c4c9c9" },
};
export const looks: Record<string, string> = { bold: "Poster", photo: "Film", quiet: "Journal", table: "Tabletop", night: "After dark" };

/** Their name as it would be in the address. */
export const slugOf = (name: string) => name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "your-cafe";

/** A link made for one cafe. Everything sits after the #, which browsers never send to a server. */
export type Link = { cafe: string; name: string; color: string; look: string; kind: Kind; quiet: boolean };
export function readLink(hash: string): Link | null {
  const q = new URLSearchParams(hash.replace(/^#/, "")), text = (k: string, n: number) => (q.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, n), cafe = text("cafe", 32);
  return cafe ? { cafe, name: text("name", 24), color: Object.hasOwn(paints, text("colour", 10)) ? text("colour", 10) : "orange", look: Object.hasOwn(looks, text("design", 10)) ? text("design", 10) : "bold", kind: Object.hasOwn(kinds, text("kind", 10)) ? (text("kind", 10) as Kind) : "coffee", quiet: q.has("quiet") } : null;
}
export const makeLink = (l: Partial<Link> & { cafe: string }, base: string) => `${base}/start#${new URLSearchParams({ cafe: l.cafe, ...(l.name && { name: l.name }), ...(l.color && l.color !== "orange" && { colour: l.color }), ...(l.look && l.look !== "bold" && { design: l.look }), ...(l.kind && l.kind !== "coffee" && { kind: l.kind }), ...(l.quiet && { quiet: "1" }) }).toString()}`;

/** The first letter of the cafe on its colour, until it adds its own logo. */
export function badge(name: string, color: string) {
  const c = document.createElement("canvas"), x = c.getContext("2d")!, p = paints[color] ?? paints.orange; c.width = c.height = 144; x.fillStyle = p.deep; x.fillRect(0, 0, 144, 144); x.fillStyle = p.main; x.beginPath(); x.arc(72, 72, 56, 0, 7); x.fill();
  x.fillStyle = "#fff"; x.font = `800 78px ${getComputedStyle(document.body).fontFamily}`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText([...name.trim()][0]?.toUpperCase() ?? "C", 72, 100); return c.toDataURL("image/png");
}

const mid = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1] ?? 0;
type News = { loaded?: number; ready?: true; failed?: string };
export type World = ReturnType<typeof openCafe>;
export function openCafe(news: (n: News) => void) {
  // The clock in the demo says twenty to nine in the evening, in India: the cafe's busy hour, whenever someone looks.
  const day = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), gap = Date.parse(`${day}T20:40:00+05:30`) - Date.now(), base = new URL(FILES, location.origin).href;
  const worker = new Worker(`${base}base.js`, { type: "module" }), waiting = new Map<number, (a: { rows?: unknown[]; error?: { message: string } }) => void>(), bells = new Set<() => void>(); let n = 1, open!: () => void; const ready = new Promise<void>((ok) => { open = ok; });
  worker.onmessage = ({ data }) => { if (data.loaded) news({ loaded: data.loaded }); if (data.failed) news({ failed: data.failed }); if (data.step === "ready") { open(); news({ ready: true }); } };
  worker.onerror = () => news({ failed: "worker" });
  const line = () => { const c = new MessageChannel(); worker.postMessage({ port: true }, [c.port1]); return c.port2; }, mine = line();
  mine.onmessage = ({ data }) => { if ("changed" in data) return bells.forEach((f) => f()); const f = waiting.get(data.id); waiting.delete(data.id); f?.(data); };
  const sql = <T = Record<string, unknown>>(text: string, params: unknown[] = []) => new Promise<T[]>((ok, no) => { const id = n++; waiting.set(id, (a) => (a.error ? no(new Error(a.error.message)) : ok((a.rows ?? []) as T[]))); mine.postMessage({ id, do: "query", text, params }); });
  worker.postMessage({ start: { files: base, gap, cafe: `${base}cafe.json.gz`, day } });
  /** Every old bill, worked out again from the dishes as they are now. */
  const recount = async () => {
      await sql("update order_items x set name = i.name, price = i.price, cost = i.cost, detail = '' from items i where i.id = x.item_id");
      await sql(`with a as (select order_id, sum(price * qty)::int as sub from order_items group by 1), b as (select order_id, sub, round(sub * 0.05)::int as tax from a), c as (select *, round((sub + tax) / 100.0)::int * 100 as total from b) update orders o set subtotal = c.sub, discount = 0, treat_off = 0, treat_cost = 0, treat_name = '', club_off = 0, club_bp = 0, pass_off = 0, tax = c.tax, round_off = c.total - c.sub - c.tax, total = c.total, paid_gift = 0, pay_method = case when o.pay_status in ('paid', 'refunded') then case when o.pay_method in ('cash', 'card') then o.pay_method else 'upi' end end, paid_cash = case when o.pay_status in ('paid', 'refunded') and o.pay_method = 'cash' then c.total else 0 end, paid_card = case when o.pay_status in ('paid', 'refunded') and o.pay_method = 'card' then c.total else 0 end, paid_upi = case when o.pay_status in ('paid', 'refunded') and o.pay_method not in ('cash', 'card') then c.total else 0 end, paid_online = 0 from c where c.order_id = o.id and o.prepaid is null`); // gift cards, passes and seats keep their price
  };
  /** Other dishes: what was on the shelves and what an office asked for was for the old ones. */
  const clear = async () => { for (const t of ["recipes", "stock_moves", "stock"]) await sql(`delete from ${t}`); await sql("update items set left_now = null, left_daily = null, left_day = null"); await sql("with gone as (delete from office_orders returning order_id) delete from orders where id in (select order_id from gone)"); await sql("update order_items set used = null where used is not null"); };
  let theirs: string[] | null = null; // what a regular has, when the menu is the visitor's own
  const newest = async (): Promise<Order | undefined> => (await sql<Order>("select id::text, number, token, status, pay_status as pay from orders where start_at is null order by created_at desc limit 1"))[0], WHO = "0000000077";
  return {
    ready, sql, line, newest, src: (d: string) => `${base}index.html#d=${d}&t=${gap}`, onChange: (f: () => void) => { bells.add(f); return () => { bells.delete(f); }; }, stop: () => worker.terminate(),
    /** The visitor's own menu. Ten of their dishes take over the two months of old orders, the rest are added. */
    async own(list: Own[]) {
      await clear(); const { shelves: names, dishes } = arrange(list), shelves = names.map((n) => n.slice(0, 40)), rows = dishes.map((d, n) => ({ n, slot: d.slot, shelf: d.shelf, name: d.name.slice(0, 80), about: d.about.slice(0, 200), price: Math.round((d.sizes[0]?.price ?? d.price) * 100), sizes: d.sizes.length > 1 ? d.sizes.map((z) => ({ name: z.name, price: Math.round(z.price * 100) })) : [], veg: d.veg, photo: d.pic ? `/demo/${d.pic}.jpg` : "", cut: d.pic ? `/demo/cut/${d.pic}.webp` : "", star: [1, 2, 8].includes(d.slot) })), most = Math.min(10, rows.length), top = rows.find((r) => r.slot === 1)!, D = JSON.stringify(rows);
      // Which of the sample's dishes each old order had, so a second photo starts from the same two months as the first. What the first one added makes room.
      await sql("create table if not exists sample_had as select x.id, i.sort as slot from order_items x join items i on i.id = x.item_id where i.sort between 1 and 10 and not i.club");
      await sql("update order_items x set item_id = i.id from sample_had h, items i where h.id = x.id and i.sort = h.slot and not i.club and x.item_id <> i.id"); await sql("update order_items x set item_id = (select id from items where sort = 1 and not club) from items i where i.id = x.item_id and i.sort >= 20 and not i.club"); await sql("update items set archived = sort >= 20 where not club");
      await sql("update categories c set name = x.name from unnest($1::text[]) with ordinality x(name, n) where c.sort = x.n", [shelves]); await sql("insert into categories (cafe_id, name, sort) select k.id, x.name, x.n from cafes k, unnest($1::text[]) with ordinality x(name, n) where not exists (select 1 from categories where sort = x.n)", [shelves]);
      await sql(`update items i set name = d.name, about = d.about, price = d.price, photo = d.photo, cut = d.cut, star = d.star, veg = d.veg, sizes = d.sizes, addons = '[]', cost = d.price * 3 / 10, member_off = case when d.star then d.price / 1000 * 100 else 0 end, gift = d.price <= 9000, category_id = (select id from categories where sort = d.shelf) from jsonb_to_recordset($1::jsonb) d(slot int, name text, about text, price int, sizes jsonb, photo text, cut text, shelf int, star boolean, veg boolean) where d.slot > 0 and i.sort = d.slot and not i.club`, [D]);
      if (most < 10) { const free = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((k) => !rows.some((r) => r.slot === k)), full = rows.filter((r) => r.slot).map((r) => r.slot); for (const [k, f] of free.entries()) await sql("update order_items x set item_id = t.id from items i, items t where x.item_id = i.id and i.sort = $1 and not i.club and t.sort = $2 and not t.club", [f, full[k % full.length]]); await sql("update items set archived = true where sort = any($1::int[]) and not club", [free]); }
      await sql("insert into items (cafe_id, category_id, name, about, price, sizes, veg, photo, cut, sort, cost, gift) select c.cafe_id, c.id, d.name, d.about, d.price, d.sizes, d.veg, d.photo, d.cut, 20 + d.n, d.price * 3 / 10, d.price <= 9000 from jsonb_to_recordset($1::jsonb) d(n int, slot int, shelf int, name text, about text, price int, sizes jsonb, veg boolean, photo text, cut text) join categories c on c.sort = d.shelf where d.slot = 0", [D]);
      await sql("update items set category_id = (select id from categories where sort = 1) where archived or club"); await sql("delete from categories c where not exists (select 1 from items where category_id = c.id)");
      await recount(); const mine = rows.filter((r) => r.slot && !r.sizes.length), two = [top, mine.find((r) => r.shelf !== top.shelf) ?? mine.find((r) => r !== top)].filter((r) => !!r); theirs = two.map((r) => r.name);
      await sql("update pass_plans set name = $1, price = $2, items = (select array_agg(id) from items where sort = 1 and not club)", [`10 × ${top.name}`.slice(0, 60), top.price * 9]);
      const pics = [...new Set(rows.filter((r) => r.photo).map((r) => r.photo))].slice(0, 4); if (pics.length > 2) await sql("update cafes set site = site || jsonb_build_object('gallery', $1::jsonb, 'news', $2::jsonb)", [JSON.stringify(["/demo/cafe.jpg", ...pics]), JSON.stringify({ title: `${top.name}, made fresh`, text: top.about || "Order it here, or at your table." })]);
      await sql("update cafes set delivery = delivery || $1::jsonb", [JSON.stringify({ least: 0, ...(mid(rows.map((r) => r.price)) < 8000 && { fee: 2000, free: 19900 }) })]); // one dish is always enough to try it
    },
    /** Another kind of place: other dishes and prices, and every old bill worked out again from them. */
    async menu(kind: Kind) {
      const m = kinds[kind].menu; if (!m) return; await clear(); const dishes = m.dishes.map(([name, about, price, photo, shelf, star], i) => ({ slot: i + 1, name, about, price: price * 100, photo: `/demo/${photo}.jpg`, cut: `/demo/cut/${photo}.webp`, shelf, star: !!star, veg: photo !== "sandwich" }));
      await sql("update categories c set name = x.name from unnest($1::text[]) with ordinality x(name, n) where c.sort = x.n", [m.shelves]);
      await sql(`update items i set name = d.name, about = d.about, price = d.price, photo = d.photo, cut = d.cut, star = d.star, veg = d.veg, sizes = '[]', addons = '[]', cost = d.price * 3 / 10, member_off = case when d.star then d.price / 1000 * 100 else 0 end, gift = d.price <= 9000, category_id = (select id from categories where sort = d.shelf) from jsonb_to_recordset($1::jsonb) d(slot int, name text, about text, price int, photo text, cut text, shelf int, star boolean, veg boolean) where i.sort = d.slot and not i.club`, [JSON.stringify(dishes)]);
      await recount();
      await sql("update pass_plans set name = $1, price = $2, items = (select array_agg(i.id) from items i join categories c on c.id = i.category_id where c.sort = 1 and not i.club)", [m.pass.name, m.pass.price * 100]);
      await sql("update events set name = $1, about = $2, photo = $3 where price = 0", [m.event[0], m.event[1], `/demo/${m.event[2]}.jpg`]);
      if (kind === "chai") await sql("update cafes set delivery = delivery || '{\"least\": 0, \"fee\": 2000, \"free\": 19900}'::jsonb"); // small bills
      await sql("update cafes set site = site || jsonb_build_object('gallery', $1::jsonb, 'news', $2::jsonb)", [JSON.stringify(m.photos.map((x) => `/demo/${x}.jpg`)), JSON.stringify({ title: m.news[0], text: m.news[1] })]);
    },
    /** Puts the visitor's cafe on everything. */
    owner: (name: string) => sql("update users set name = $1 where role = 'owner'", [name || "Boss"]),
    dress: (c: Cafe) => sql(`update cafes set name = $1, slug = $2, color = $3, about = '', site = site || jsonb_build_object('look', $4::text, 'icon', $5::text, 'story', jsonb_build_object('title', 'How it all began', 'text', E'Your story goes here, in your own words.\\nTwo or three lines are enough.', 'photo', $6::text))`, [c.name, slugOf(c.name), c.color, c.look, badge(c.name, c.color), `/demo/${kinds[c.kind].stand[0]}.jpg`]),
    /** The newest order, or a new one when that has already been cooked or paid for. */
    async wants(what: "cook" | "pay") {
      const o = await newest(); if (o && (what === "cook" ? ["new", "making"].includes(o.status) : o.pay === "unpaid" || o.pay === "claimed")) return o;
      const t = crypto.randomUUID().replaceAll("-", "").slice(0, 24);
      await sql(`with was as (select * from orders where source = 'table' and prepaid is null and discount = 0 order by created_at desc limit 1), made as (insert into orders (cafe_id, token, client_key, number, source, table_id, table_name, guest_name, status, pay_status, subtotal, tax, gst_bp, gst_mode, round_off, total) select cafe_id, $1, $1, (select max(number) + 1 from orders where created_at > now() - interval '14 hours'), 'table', table_id, table_name, 'Meera', $2, 'unpaid', subtotal, tax, gst_bp, gst_mode, round_off, total from was returning id, cafe_id, number) insert into order_items (cafe_id, order_id, item_id, name, price, qty) select m.cafe_id, m.id, i.item_id, i.name, i.price, i.qty from order_items i, was w, made m where i.order_id = w.id`, [t, what === "cook" ? "new" : "ready"]);
      await sql("update counters set value = value + 1 where key like 'day:%' and key = (select max(key) from counters where key like 'day:%')"); return (await newest())!;
    },
    packed: (id: string) => sql("update orders set status = 'ready', ready_at = now() where id = $1 and status in ('new','making')", [id]),
    /** A few weeks later: seven visits, seven stamps, and a usual. */
    async regular(guest: Screen, c: Cafe) {
      const slug = slugOf(c.name), key = `cafeos:${slug}`, had = (guest.recall(key) as { orders: { token: string; at: number }[] } | null)?.orders ?? [];
      const past = await sql<{ id: string; token: string }>("select distinct on (created_at::date) id::text, token from orders where pay_status = 'paid' and source = 'table' and created_at between now() - interval '24 days' and now() - interval '2 days' order by created_at::date desc, total desc limit 7"), ids = past.map((o) => o.id);
      await sql("insert into customers (cafe_id, phone, name, offers_ok) select id, $1, 'Riya', true from cafes on conflict do nothing", [WHO]); await sql("update orders set guest_phone = $1, guest_name = 'Riya', member_id = null where id = any($2::uuid[]) or token = any($3::text[])", [WHO, ids, had.map((o) => o.token)]);
      await sql("delete from stamps where phone = $1", [WHO]); await sql("insert into stamps (cafe_id, order_id, phone, created_at) select cafe_id, id, $1, created_at from orders where id = any($2::uuid[]) on conflict do nothing", [WHO, ids]);
      const usual = await sql<{ itemId: string }>(`select id::text as "itemId" from items where name = any($1::text[]) and not archived order by array_position($1::text[], name)`, [theirs ?? kinds[c.kind].usual]);
      guest.keep(key, { orders: [...had, ...past.map((o) => ({ token: o.token, at: 0 }))], usual: usual.map((u) => ({ id: u.itemId, itemId: u.itemId, qty: 1, name: "", price: 0 })) });
    },
    /** An office fills in the form for food. Who they are is filled in, so they only choose. */
    form: (guest: Screen, name: string, company: object) => guest.keep(`cafeos-office:${slugOf(name)}`, { people: 25, picks: {}, who: company, at: Date.now() }),
    /** They are at home now, a little over a kilometre away. */
    home: (guest: Screen, name: string) => guest.keep(`cafeos-home:${slugOf(name)}`, { way: "deliver", at: { house: "Flat 12, Rose Court", area: "Behind the park", landmark: "The blue gate", spot: { lat: 28.6421, lng: 77.2098 } } }),
  };
}
export type Heard = { cafeos: "here" | "at" | "shown" | "tapped" | "leave" | "note" | "open" | "print" | "back"; device: string; path?: string; href?: string; file?: string; title?: string; body?: string; url?: string; to?: string };
export const frameOf = (d: Device): "guest" | "staff" => (d === "guest" ? "guest" : "staff");
