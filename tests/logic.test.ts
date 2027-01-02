import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { deal, cleanName, cleanPhone, isEmail, readGoogleProfile, kept, planAction, upfront, whatsapp } from "../lib/logic.ts";
import { card, dishes, lines, plans, site, spoken, stops } from "../content/site.ts";
import { asks, chapters, devices, first, kinds, main, parts, story, tourLines } from "../content/tour.ts";
import { unnamed } from "../content/site.ts";
import { voiceFile } from "../lib/sound.ts";
import { arrange, kindFrom, pictureOf, usable, type Found, type Own } from "../lib/own-menu.ts";
import { looks, makeLink, paints, readLink, slugOf } from "../lib/tour.ts";

test("money collected in advance", () => assert.equal(upfront(20, 15), 24985));

test("commission kept", () => assert.equal(kept(60), 5250));

test("WhatsApp links use the right number and encode the text", () => {
  assert.match(site.phone, /^91\d{10}$/);
  assert.equal(whatsapp("a & b"), `https://wa.me/${site.phone}?text=a%20%26%20b`);
});

test("a plan takes payment only when everything in it is ready", () => {
  const plan = { ...plans[1], payLinks: { yearly: "https://rzp.io/x" } };
  assert.equal(planAction({ ...plan, includes: [{ name: "Stock", status: "building" }] }).href, "/start?plan=growth&pay=yearly");
  assert.equal(planAction({ ...plan, includes: [{ name: "QR ordering", status: "ready" }] }).href, "https://rzp.io/x");
  assert.equal(planAction({ ...plan, includes: [] }, "monthly").href, "/start?plan=growth&pay=monthly"); // no autopay link yet
});

test("the yearly deal is measured against what monthly really costs", () => {
  assert.deepEqual(deal(499), { full: 5988, year: 4990, save: 998, each: 416 });
  for (const p of plans) { const d = deal(p.price); assert.equal(d.full, p.price * 12); assert.ok(d.each * 12 >= d.year && d.each < p.price); }
});

test("the cafe name in a demo link is tidied", () => {
  assert.equal(cleanName("  Blue \n Cup  "), "Blue Cup");
  assert.equal(cleanName("x".repeat(60)).length, 24);
});

test("phone numbers and emails are checked before they are sent", () => {
  for (const x of ["8700942276", "087009-42276", "+91 87009 42276", "918700942276"]) assert.equal(cleanPhone(x), "+91 87009 42276");
  assert.equal(cleanPhone("12345"), "");
  assert.equal(cleanPhone("+971 50 123 4567"), "+971501234567");
  assert.ok(isEmail("a@b.in"));
  assert.ok(!isEmail("a@b"));
});

test("Google's reply fills in the name and email", () => {
  const token = `x.${Buffer.from(JSON.stringify({ name: "Zoë", email: "z@a.in" })).toString("base64url")}.y`;
  assert.deepEqual(readGoogleProfile(token), { name: "Zoë", email: "z@a.in" });
  assert.equal(readGoogleProfile("junk"), null);
});

test("the form Netlify reads has every field we send", () => {
  const html = readFileSync(new URL("../public/__forms.html", import.meta.url), "utf8");
  for (const k of ["name", "email", "phone", "cafe", "area", "needs", "time", "plan", "kind", "today", "tables", "website"]) assert.match(html, new RegExp(`name="${k}"`));
});

test("every line the guide says has a recording", () => { for (const line of [...spoken(), ...tourLines().map(unnamed)]) assert.ok(existsSync(`public/voice/${voiceFile(line)}`), line); });

test("the homepage: her lines fit beside her, and every place, dish and plan it names is there", () => {
  for (const l of Object.values(lines)) assert.ok(l.length < 66, l); for (const s of stops) assert.ok(s.id in lines, s.id); const page = readFileSync("app/page.tsx", "utf8"); for (const [, at] of page.matchAll(/data-say="([a-z]+)"/g)) assert.ok(at in lines, at);
  for (const d of dishes) assert.ok(existsSync(`public/demo/cut/${d.photo}.webp`), d.photo); for (const c of card) for (const [name, , plan] of c.items) assert.ok(plans.some((p) => p.name === plan), name);
  for (const [, f] of readFileSync("app/globals.css", "utf8").matchAll(/url\((\/room\/[a-z-]+\.webp)\)/g)) { assert.ok(existsSync(`public${f}`), f); assert.ok(readFileSync(`public${f}`).length < 100_000, `${f} is too heavy`); }
});

test("the film and what goes with it are there, and light enough for a phone", () => { for (const [f, most] of [["cafe.mp4", 5_000_000], ["cafe-loop.mp4", 600_000], ["cafe.webp", 100_000], ["cafe.vtt", 2_000]] as const) { const at = `public/video/${f}`; assert.ok(existsSync(at), at); assert.ok(readFileSync(at).length < most, `${at} is too heavy`); } });

test("the guided demo only names parts, screens and photos that exist", () => {
  const ids = parts.map((p) => p.id); assert.equal(new Set(ids).size, ids.length);
  for (const id of [...Object.values(first).flat(), ...main, ...parts.flatMap((p) => p.then ?? [])]) assert.ok(ids.includes(id), id);
  for (const p of parts) { assert.ok(p.steps.length > 0, p.id); assert.ok(p.tab.length < 16, `"${p.tab}" is too long for the row at the top`); for (const s of p.steps) { assert.ok(s.on in devices, s.say); assert.ok(!s.done || s.show?.length, `"${s.say}" needs something to show`); assert.ok(s.say.length < 96, s.say); } }
  for (const k of Object.values(kinds)) { for (const d of [...k.stand, ...(k.menu?.dishes.map((x) => x[3]) ?? [])]) assert.ok(existsSync(`public/demo/cut/${d}.webp`) && existsSync(`public/demo/${d}.jpg`), d); if (k.menu) { assert.equal(k.menu.dishes.length, 10); for (const u of k.usual) assert.ok(k.menu.dishes.some((x) => x[0] === u), u); } }
  assert.ok(asks[0].a.includes(String(plans[0].price)));
});

test("the menu holds every part once, and the order that plays goes through it word by word", () => {
  assert.deepEqual(chapters.flatMap((c) => c.parts).sort(), parts.map((p) => p.id).sort()); assert.equal(story.length, chapters.length);
  for (const c of chapters) assert.ok(c.name.length < 9, `"${c.name}" is too long for a small phone`); for (const x of story) assert.ok(x.on in devices && x.say.length < 96, x.say);
});

test("every place in the demo has its photos, and they are light", () => { for (const n of ["room", "table", "kitchen", "counter", "home", "office"]) for (const k of ["", "-wide", "-soft"]) { const f = `public/start/${n}${k}.webp`; assert.ok(existsSync(f), f); assert.ok(readFileSync(f).length < 80_000, `${f} is too heavy`); } });
test("the demo's own files are there", () => { for (const f of ["index.html", "app.js", "app.css", "base.js", "cafe.json.gz", "pg/pglite.wasm.gz", "pg/pglite.data.gz", "pg/initdb.wasm.gz"]) assert.ok(existsSync(`public/demo/${f}`), f); });

test("the demo can read a photo of a menu", () => { for (const f of ["reader.js", "worker.mjs", "engine.mjs", "find.onnx", "read.onnx", "letters.txt", "ort.wasm.min.mjs", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm.gz"]) assert.ok(existsSync(`public/demo/read/${f}`), f); const f = "public/start/menu.webp"; assert.ok(readFileSync(f).length < 80_000, `${f} is too heavy`); });
test("a dish from a visitor's menu gets a picture that fits, or none", () => {
  for (const [name, pic, section] of [["Classic Cold Coffee", "cold"], ["Cold Coffee with Ice Cream", "cold"], ["Mango Lassi", "lassi"], ["Chicken Biryani", "biryani"], ["Paneer Paratha", "paratha"], ["Tandoori Momos", "friedmomos"], ["Brownie Shake", "choco"], ["Hot Chocolate", "hotchocolate"], ["Margherita", "pizza"], ["Farm Fresh", "pizza", "Pizza"], ["Poha", "", "Breakfast"], ["Mineral Water", ""]]) assert.equal(pictureOf(name, section), pic, name);
  for (const [, p] of readFileSync("lib/own-menu.ts", "utf8").matchAll(/\["([a-z]+)", \//g)) for (const f of [`public/demo/cut/${p}.webp`, `public/demo/${p}.jpg`]) assert.ok(existsSync(f), f);
});
test("a visitor's own menu keeps its order, and ten dishes take over the old bills", () => {
  const dish = (section: string, name: string, price = 100): Own => ({ section, name, about: "", price, sizes: [], veg: true }), list = [...["Espresso", "Cappuccino", "Cold Coffee"].map((n) => dish("Coffee", n)), ...["Veg Momos", "Paneer Momos", "Fried Momos"].map((n) => dish("Momos", n)), ...["Oreo Shake", "Mango Shake", "Rose Shake", "Banana Shake", "Kiwi Shake", "Plum Shake"].map((n) => dish("Shakes", n))], { shelves, dishes } = arrange(list);
  assert.deepEqual(shelves, ["Coffee", "Momos", "Shakes"]); assert.equal(dishes.length, 12); assert.deepEqual(dishes.map((d) => d.slot).filter(Boolean).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); assert.ok(dishes.filter((d) => [1, 2].includes(d.slot)).every((d) => d.section === "Coffee"));
  const few = arrange([dish("Chai", "Masala chai", 20), dish("Chai", "Samosa", 15), dish("Chai", "Bun maska", 40)]); assert.deepEqual(few.dishes.map((d) => d.slot).sort(), [1, 2, 8]); assert.equal(kindFrom(list), "coffee"); assert.equal(kindFrom(few.dishes), "chai");
});
test("dishes the reader wasn't sure of stay out of the demo, unless too few are left", () => {
  const found = (n: number, look: string): Found[] => Array.from({ length: n }, (_, i) => ({ section: "Food", name: `${look || "Dish"} ${i}`, about: "", price: 90, sizes: [], look }));
  assert.equal(usable([...found(9, ""), ...found(3, "price")], () => false).length, 9); assert.equal(usable([...found(1, ""), ...found(4, "price")], () => false).length, 5); assert.equal(usable([...found(4, ""), { ...found(1, "")[0], name: "No price", price: null }], () => false).length, 4);
});

test("a personal demo link keeps what was chosen, and ignores what it doesn't know", () => {
  const l = { cafe: "Chai & Charcha", name: "Aditi", color: "plum", look: "quiet", kind: "chai" as const, quiet: false }, link = makeLink(l, "https://x.in");
  assert.deepEqual(readLink(new URL(link).hash), l); assert.equal(readLink(""), null); assert.equal(readLink("#name=A"), null);
  const odd = readLink("#cafe=A&colour=<b>&design=toString&kind=constructor")!; assert.ok(odd.color in paints && Object.hasOwn(looks, odd.look) && Object.hasOwn(kinds, odd.kind));
  assert.equal(slugOf("Chai & Charcha"), "chai-and-charcha"); assert.equal(slugOf("चाय"), "your-cafe");
});
