import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { deal, cleanName, cleanPhone, isEmail, readGoogleProfile, kept, planAction, upfront, whatsapp } from "../lib/logic.ts";
import { plans, site, spoken } from "../content/site.ts";
import { asks, chapters, devices, first, kinds, main, parts, story, tourLines } from "../content/tour.ts";
import { unnamed } from "../content/site.ts";
import { voiceFile } from "../lib/sound.ts";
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

test("every place in the demo has its photos, and they are light", () => { for (const n of ["room", "table", "kitchen", "counter", "home"]) for (const k of ["", "-wide", "-soft"]) { const f = `public/start/${n}${k}.webp`; assert.ok(existsSync(f), f); assert.ok(readFileSync(f).length < 80_000, `${f} is too heavy`); } });
test("the demo's own files are there", () => { for (const f of ["index.html", "app.js", "app.css", "base.js", "cafe.json.gz", "pg/pglite.wasm.gz", "pg/pglite.data.gz", "pg/initdb.wasm.gz"]) assert.ok(existsSync(`public/demo/${f}`), f); });

test("a personal demo link keeps what was chosen, and ignores what it doesn't know", () => {
  const l = { cafe: "Chai & Charcha", name: "Aditi", color: "plum", look: "quiet", kind: "chai" as const, quiet: false }, link = makeLink(l, "https://x.in");
  assert.deepEqual(readLink(new URL(link).hash), l); assert.equal(readLink(""), null); assert.equal(readLink("#name=A"), null);
  const odd = readLink("#cafe=A&colour=<b>&design=toString&kind=constructor")!; assert.ok(odd.color in paints && Object.hasOwn(looks, odd.look) && Object.hasOwn(kinds, odd.kind));
  assert.equal(slugOf("Chai & Charcha"), "chai-and-charcha"); assert.equal(slugOf("चाय"), "your-cafe");
});
