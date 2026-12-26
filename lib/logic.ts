import { FREE_MONTHS, site, type Plan } from "../content/site.ts";

export const rupees = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const whatsapp = (message: string) => `https://wa.me/${site.phone}?text=${encodeURIComponent(message)}`;

/** The cafe name in a /table#Name link: one line, 24 characters at most. */
export const cleanName = (raw: string) => Array.from(raw.replace(/\s+/g, " ").trim()).slice(0, 24).join("");

/** Commission a cafe keeps when these orders come direct. */
export const kept = (orders: number, average = 350, commission = 25) => (orders * average * commission) / 100;

/** Money a cafe collects in advance in a month. It is owed to guests as food and coffee, so it is not profit. */
export const upfront = (giftCards: number, passes: number, giftValue = 500, passPrice = 999) => giftCards * giftValue + passes * passPrice;

/** Yearly against monthly. `full` is what twelve monthly payments really cost, so it is the only price we ever cross out. */
export function deal(price: number, free = FREE_MONTHS) {
  const full = price * 12, year = price * (12 - free);
  return { full, year, save: full - year, each: Math.ceil(year / 12) };
}

/** Online payment opens only when a link is set and everything in the plan works today. Otherwise we book a setup. */
export type Pay = "yearly" | "monthly";
export function planAction(plan: Plan, pay: Pay = "yearly") {
  const link = plan.payLinks?.[pay];
  if (link?.startsWith("https://") && plan.includes.every((i) => i.status === "ready"))
    return { label: pay === "yearly" ? "Pay for the year" : "Set up autopay", href: link };
  return { label: pay === "yearly" ? "Get the yearly deal" : "Start monthly", href: `/start?plan=${plan.id}&pay=${pay}` };
}

export type Lead = { name: string; email: string; cafe: string; area: string; needs: string[]; phone: string; time: string; plan: string };

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** "087009-42276" becomes "+91 87009 42276". Numbers from other countries need a +. Empty when it cannot be a phone number. */
export function cleanPhone(raw: string) {
  const d = raw.replace(/\D/g, "");
  const local = d.replace(/^(?:0|91)(?=\d{10}$)/, "");
  if (/^[6-9]\d{9}$/.test(local)) return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  return raw.trim().startsWith("+") && !d.startsWith("91") && d.length >= 8 && d.length <= 15 ? `+${d}` : "";
}

export const leadMessage = (v: Lead, plan?: string) =>
  ["Hi CafeOS, I'd like it for my cafe.", `Name: ${v.name}`, `Cafe: ${v.cafe}, ${v.area}`, `First: ${v.needs.join(", ")}`, plan && `Plan: ${plan}`, `Phone: ${cleanPhone(v.phone)}`, `Call: ${v.time}`].filter(Boolean).join("\n");

/** Reads the name and email from Google's reply, only to fill in the form. Never use this to decide who may see something. */
export function readGoogleProfile(token: string) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part), (c) => c.charCodeAt(0))));
    return typeof p.email === "string" ? { name: String(p.name ?? ""), email: p.email as string } : null;
  } catch { return null; }
}
