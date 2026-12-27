import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { deal, cleanName, cleanPhone, isEmail, readGoogleProfile, kept, planAction, upfront, whatsapp } from "../lib/logic.ts";
import { plans, site, spoken } from "../content/site.ts";
import { voiceFile } from "../lib/sound.ts";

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
  for (const k of ["name", "email", "phone", "cafe", "area", "needs", "time", "plan", "website"]) assert.match(html, new RegExp(`name="${k}"`));
});

test("every line the guide says has a recording", () => { for (const line of spoken()) assert.ok(existsSync(`public/voice/${voiceFile(line)}`), line); });
