import { kinds, type Device, type Kind } from "../content/tour.ts";
import { rupees } from "./logic.ts";

/** The engine behind the guided demo: the sample cafe's database, running in the visitor's browser, and the screens that share it.
 * The files in public/demo/ are the real app, bundled by `demo/build.mjs` in the app's repo. Nothing the visitor does here leaves their browser. */
export type Cafe = { name: string; color: string; look: string; kind: Kind };
export type Screen = {
  go(to: string): Promise<void>; back(): void; again(): Promise<void>; path(): string; wake(on: boolean): void; cookie(k: string, v: string): void; line(p: MessagePort): void; keep(k: string, v: unknown): void; recall(k: string): unknown;
  point(what: string): Promise<boolean>; unpoint(): void; has(what: string): boolean; tap(what: string): Promise<boolean>; maybe(what: string): Promise<boolean>; slide(what: string): Promise<boolean>; scroll(what: string): void; value(what: string): string | null; type(what: string, text: string): Promise<boolean>;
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

type News = { loaded?: number; ready?: true; failed?: string };
export type World = ReturnType<typeof openCafe>;
/** `after` is waited for before the big files are fetched, so the small cafe comes first on a slow line. */
export function openCafe(news: (n: News) => void, after: Promise<unknown> = Promise.resolve()) {
  // The clock in the demo says twenty to nine in the evening, in India: the cafe's busy hour, whenever someone looks.
  const day = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), gap = Date.parse(`${day}T20:40:00+05:30`) - Date.now(), base = new URL(FILES, location.origin).href;
  const worker = new Worker(`${base}base.js`, { type: "module" }), waiting = new Map<number, (a: { rows?: unknown[]; error?: { message: string } }) => void>(), bells = new Set<() => void>(); let n = 1, open!: () => void; const ready = new Promise<void>((ok) => { open = ok; });
  worker.onmessage = ({ data }) => { if (data.loaded) news({ loaded: data.loaded }); if (data.failed) news({ failed: data.failed }); if (data.step === "ready") { open(); news({ ready: true }); } };
  worker.onerror = () => news({ failed: "worker" });
  const line = () => { const c = new MessageChannel(); worker.postMessage({ port: true }, [c.port1]); return c.port2; }, mine = line();
  mine.onmessage = ({ data }) => { if ("changed" in data) return bells.forEach((f) => f()); const f = waiting.get(data.id); waiting.delete(data.id); f?.(data); };
  const sql = <T = Record<string, unknown>>(text: string, params: unknown[] = []) => new Promise<T[]>((ok, no) => { const id = n++; waiting.set(id, (a) => (a.error ? no(new Error(a.error.message)) : ok((a.rows ?? []) as T[]))); mine.postMessage({ id, do: "query", text, params }); });
  void after.then(() => worker.postMessage({ start: { files: base, gap, cafe: `${base}cafe.json.gz`, day } }));
  const newest = async (): Promise<Order | undefined> => (await sql<Order>("select id::text, number, token, status, pay_status as pay from orders order by created_at desc limit 1"))[0], WHO = "0000000077";
  return {
    ready, sql, line, newest, src: (d: string) => `${base}index.html#d=${d}&t=${gap}`, onChange: (f: () => void) => { bells.add(f); return () => { bells.delete(f); }; }, stop: () => worker.terminate(),
    /** Another kind of place: other dishes and prices, and every old bill worked out again from them. */
    async menu(kind: Kind) {
      const m = kinds[kind].menu; if (!m) return; const dishes = m.dishes.map(([name, about, price, photo, shelf, star], i) => ({ slot: i + 1, name, about, price: price * 100, photo: `/demo/${photo}.jpg`, cut: `/demo/cut/${photo}.webp`, shelf, star: !!star, veg: photo !== "sandwich" }));
      await sql("update categories c set name = x.name from unnest($1::text[]) with ordinality x(name, n) where c.sort = x.n", [m.shelves]);
      await sql(`update items i set name = d.name, about = d.about, price = d.price, photo = d.photo, cut = d.cut, star = d.star, veg = d.veg, sizes = '[]', addons = '[]', cost = d.price * 3 / 10, member_off = case when d.star then d.price / 1000 * 100 else 0 end, gift = d.price <= 9000, category_id = (select id from categories where sort = d.shelf) from jsonb_to_recordset($1::jsonb) d(slot int, name text, about text, price int, photo text, cut text, shelf int, star boolean, veg boolean) where i.sort = d.slot and not i.club`, [JSON.stringify(dishes)]);
      await sql("update order_items x set name = i.name, price = i.price, cost = i.cost, detail = '' from items i where i.id = x.item_id");
      await sql(`with a as (select order_id, sum(price * qty)::int as sub from order_items group by 1), b as (select order_id, sub, round(sub * 0.05)::int as tax from a), c as (select *, round((sub + tax) / 100.0)::int * 100 as total from b) update orders o set subtotal = c.sub, discount = 0, treat_off = 0, treat_cost = 0, treat_name = '', club_off = 0, club_bp = 0, pass_off = 0, tax = c.tax, round_off = c.total - c.sub - c.tax, total = c.total, paid_gift = 0, pay_method = case when o.pay_status in ('paid', 'refunded') then case when o.pay_method in ('cash', 'card') then o.pay_method else 'upi' end end, paid_cash = case when o.pay_status in ('paid', 'refunded') and o.pay_method = 'cash' then c.total else 0 end, paid_card = case when o.pay_status in ('paid', 'refunded') and o.pay_method = 'card' then c.total else 0 end, paid_upi = case when o.pay_status in ('paid', 'refunded') and o.pay_method not in ('cash', 'card') then c.total else 0 end, paid_online = 0 from c where c.order_id = o.id`);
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
    /** Tonight, for the busy evening: what was ordered where, and what it came to. */
    async tonight() {
      const all = await sql<{ where: string; what: string; total: number; pic: string }>(`select case when o.source = 'table' then coalesce(o.table_name, 'Table 4') when o.deliver then 'Home delivery' when o.source = 'online' then 'To collect' else 'Counter' end as "where", (select string_agg(case when i.qty > 1 then i.qty || ' ' || i.name else i.name end, ', ' order by i.id) from (select * from order_items where order_id = o.id order by id limit 2) i) as what, o.total, (select coalesce(m.photo, '') from order_items i join items m on m.id = i.item_id where i.order_id = o.id order by i.price desc limit 1) as pic from orders o where o.pay_status = 'paid' and o.prepaid is null and (o.created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date order by (o.source = 'table') desc, o.created_at`), [t] = await sql<{ sum: number; n: number }>("select coalesce(sum(paid_cash + paid_upi + paid_card + paid_online), 0)::int as sum, count(*)::int as n from orders where pay_status = 'paid' and (paid_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date");
      return { orders: all.map((o) => ({ where: o.where, what: o.what, total: rupees(o.total / 100), pic: o.pic })), sum: Number(t.sum) / 100 };
    },
    packed: (id: string) => sql("update orders set status = 'ready', ready_at = now() where id = $1 and status in ('new','making')", [id]),
    /** A few weeks later: seven visits, seven stamps, and a usual. */
    async regular(guest: Screen, c: Cafe) {
      const slug = slugOf(c.name), key = `cafeos:${slug}`, had = (guest.recall(key) as { orders: { token: string; at: number }[] } | null)?.orders ?? [];
      const past = await sql<{ id: string; token: string }>("select distinct on (created_at::date) id::text, token from orders where pay_status = 'paid' and source = 'table' and created_at between now() - interval '24 days' and now() - interval '2 days' order by created_at::date desc, total desc limit 7"), ids = past.map((o) => o.id);
      await sql("insert into customers (cafe_id, phone, name, offers_ok) select id, $1, 'Riya', true from cafes on conflict do nothing", [WHO]); await sql("update orders set guest_phone = $1, guest_name = 'Riya', member_id = null where id = any($2::uuid[]) or token = any($3::text[])", [WHO, ids, had.map((o) => o.token)]);
      await sql("delete from stamps where phone = $1", [WHO]); await sql("insert into stamps (cafe_id, order_id, phone, created_at) select cafe_id, id, $1, created_at from orders where id = any($2::uuid[]) on conflict do nothing", [WHO, ids]);
      const usual = await sql<{ itemId: string }>(`select id::text as "itemId" from items where name = any($1::text[]) and not archived order by array_position($1::text[], name)`, [kinds[c.kind].usual]);
      guest.keep(key, { orders: [...had, ...past.map((o) => ({ token: o.token, at: 0 }))], usual: usual.map((u) => ({ id: u.itemId, itemId: u.itemId, qty: 1, name: "", price: 0 })) });
    },
    /** They are at home now, a little over a kilometre away. */
    home: (guest: Screen, name: string) => guest.keep(`cafeos-home:${slugOf(name)}`, { way: "deliver", at: { house: "Flat 12, Rose Court", area: "Behind the park", landmark: "The blue gate", spot: { lat: 28.6421, lng: 77.2098 } } }),
  };
}
export type Heard = { cafeos: "here" | "at" | "shown" | "tapped" | "leave" | "note" | "open" | "print" | "back"; device: string; path?: string; href?: string; file?: string; title?: string; body?: string; url?: string; to?: string };
export const frameOf = (d: Device): "guest" | "staff" => (d === "guest" ? "guest" : "staff");
