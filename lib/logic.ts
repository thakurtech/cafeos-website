import { features, plans, questions, site, type Plan, type PlanId, type Question } from "../content/site.ts";

export const rupees = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const whatsapp = (message: string) =>
  `https://wa.me/${site.phone}?text=${encodeURIComponent(message)}`;

export const getPlan = (id: PlanId): Plan => plans.find((p) => p.id === id)!;
export const planFeatures = (id: PlanId) => features.filter((f) => f.plan === id);

/** A plan can be sold only when at least one of its own features works today. */
export const isOnSale = (id: PlanId) => planFeatures(id).some((f) => f.status === "ready");

export function savings(i: { orders: number; average: number; commission: number; direct: number }) {
  const moved = Math.round((i.orders * i.direct) / 100);
  const kept = moved * i.average * (i.commission / 100);
  return { moved, kept, net: kept - getPlan("starter").price };
}

export type Need = "orders" | "regulars" | "team";

export function suggestPlan(outlets: "one" | "many", need: Need): PlanId {
  if (outlets === "many") return "pro";
  return need === "orders" ? "starter" : "growth";
}

/** Where the button under the bill goes. Payment links cover one outlet only. */
export function checkout(plan: Plan, outlets: number) {
  if (!isOnSale(plan.id)) {
    return {
      kind: "waitlist" as const,
      href: whatsapp(`Hi CafeOS, tell me when the ${plan.name} plan is ready. I have ${outlets} outlet${outlets > 1 ? "s" : ""}.`),
    };
  }
  if (plan.payLink?.startsWith("https://") && outlets === 1) {
    return { kind: "pay" as const, href: plan.payLink };
  }
  return {
    kind: "whatsapp" as const,
    href: whatsapp(
      `Hi CafeOS, I want the ${plan.name} plan for ${outlets} outlet${outlets > 1 ? "s" : ""}, ${rupees(plan.price * outlets)} a month. Please send me the payment link.`,
    ),
  };
}

const skip = new Set("a an and are can do does for how i if in is it me my of on or the to we what when will with you your hai ka ki ke".split(" "));
const tokens = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !skip.has(w));

export function searchQuestions(text: string): Question[] {
  const asked = tokens(text);
  if (!asked.length) return questions;
  return questions
    .map((item) => {
      const title = tokens(item.q + " " + item.words);
      const body = tokens(item.a);
      const hit = (list: string[], w: string) =>
        list.some((t) => t === w || (w.length > 2 && t.startsWith(w)) || (t.length > 3 && w.startsWith(t)));
      return { item, score: asked.reduce((n, w) => n + (hit(title, w) ? 3 : hit(body, w) ? 1 : 0), 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((r) => r.item);
}
