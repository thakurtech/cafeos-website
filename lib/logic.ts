import { site, type Plan } from "../content/site.ts";

export const rupees = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const whatsapp = (message: string) => `https://wa.me/${site.phone}?text=${encodeURIComponent(message)}`;

/** The cafe name a visitor types: one line, 24 characters at most. */
export const cleanName = (raw: string) => Array.from(raw.replace(/\s+/g, " ").trim()).slice(0, 24).join("");

/** Shrinks a long name so it takes no more room than "Your customers." */
export const fitTitle = (name: string) => Math.min(1, 13 / Math.max(1, Array.from(name).length + 1));

/** What the QR code opens. The name sits after the #, which browsers do not send to servers. */
export const tableLink = (origin: string, cafe: string) => `${origin}/table${cafe ? `#${encodeURIComponent(cafe)}` : ""}`;

/** Commission a cafe keeps when these orders come direct. */
export const kept = (orders: number, average = 350, commission = 25) => (orders * average * commission) / 100;

/** Money a cafe collects in advance in a month. It is owed to guests as food and coffee, so it is not profit. */
export const upfront = (giftCards: number, passes: number, giftValue = 500, passPrice = 999) => giftCards * giftValue + passes * passPrice;

/** Online payment opens only when a link is set and everything in the plan works today. Otherwise we book a setup. */
export function planAction(plan: Plan) {
  if (plan.payLink?.startsWith("https://") && plan.includes.every((i) => i.status === "ready"))
    return { label: `Buy ${plan.name}`, href: plan.payLink };
  return {
    label: "Book your setup",
    href: whatsapp(`Hi CafeOS, I'd like the ${plan.name} plan (${rupees(plan.price)} a month) set up for my cafe.`),
  };
}
