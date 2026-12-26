import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanName, kept, planAction, upfront, whatsapp } from "../lib/logic.ts";
import { plans, site } from "../content/site.ts";

test("money collected in advance", () => assert.equal(upfront(20, 15), 24985));

test("commission kept", () => assert.equal(kept(60), 5250));

test("WhatsApp links use the right number and encode the text", () => {
  assert.match(site.phone, /^91\d{10}$/);
  assert.equal(whatsapp("a & b"), `https://wa.me/${site.phone}?text=a%20%26%20b`);
});

test("a plan takes payment only when everything in it is ready", () => {
  const plan = { ...plans[0], payLink: "https://rzp.io/x" };
  assert.match(planAction(plan).href, /wa\.me/);
  assert.equal(planAction({ ...plan, includes: [{ name: "QR ordering", status: "ready" }] }).href, "https://rzp.io/x");
});

test("the cafe name in a demo link is tidied", () => {
  assert.equal(cleanName("  Blue \n Cup  "), "Blue Cup");
  assert.equal(cleanName("x".repeat(60)).length, 24);
});
