import assert from "node:assert/strict";
import { test } from "node:test";
import { checkout, getPlan, isOnSale, savings, searchQuestions, suggestPlan, whatsapp } from "../lib/logic.ts";
import { features, questions, screens, site } from "../content/site.ts";

test("savings only count orders that move to direct", () => {
  assert.deepEqual(savings({ orders: 300, average: 350, commission: 25, direct: 20 }), { moved: 60, kept: 5250, net: 4751 });
  assert.equal(savings({ orders: 300, average: 350, commission: 25, direct: 0 }).net, -499);
});

test("WhatsApp links use the right number and encode the text", () => {
  assert.match(site.phone, /^91\d{10}$/);
  assert.equal(whatsapp("a & b"), `https://wa.me/${site.phone}?text=a%20%26%20b`);
});

test("plan suggestions", () => {
  assert.equal(suggestPlan("one", "orders"), "starter");
  assert.equal(suggestPlan("one", "regulars"), "growth");
  assert.equal(suggestPlan("many", "orders"), "pro");
});

test("payment links are used only for one outlet of a plan on sale", () => {
  const starter = { ...getPlan("starter"), payLink: "https://rzp.io/x" };
  assert.equal(checkout(starter, 1).kind, "pay");
  assert.equal(checkout(starter, 2).kind, "whatsapp");
  assert.equal(checkout({ ...starter, payLink: "" }, 1).kind, "whatsapp");
  for (const id of ["starter", "growth", "pro"] as const)
    if (!isOnSale(id)) assert.equal(checkout({ ...getPlan(id), payLink: "https://rzp.io/x" }, 1).kind, "waitlist");
});

test("question search finds answers and admits when it has none", () => {
  assert.match(searchQuestions("do you charge commission")[0].q, /commission/);
  assert.match(searchQuestions("zomato")[0].q, /Zomato/);
  assert.match(searchQuestions("cancel")[0].q, /stop my plan/);
  assert.equal(searchQuestions("").length, questions.length);
  assert.equal(searchQuestions("xylophone").length, 0);
});

test("every sample screen points at a real feature", () => {
  for (const s of screens) assert.ok(features.some((f) => f.name === s.feature), s.feature);
});
