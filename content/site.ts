/**
 * Everything the site says about CafeOS lives here.
 * Change prices, features, answers and contact details in this file.
 */

export const site = {
  name: "CafeOS",
  description:
    "Billing, QR ordering, gift cards, coffee passes and WhatsApp offers in one system, set up for your cafe.",
  /** Country code first, digits only. */
  phone: "918700942276",
  phoneDisplay: "+91 87009 42276",
};

/** "ready" = works end to end in the product today. "building" = we agree a date with the cafe before it pays. */
export type Status = "ready" | "building";

export type FeatureId = "billing" | "qr" | "online" | "gift" | "pass" | "whatsapp" | "bulk";
export type Feature = { id: FeatureId; name: string; title: string; text: string };

/** The big feature blocks, in page order. Their cards are in components/feature-cards.tsx. */
export const features: Feature[] = [
  { id: "billing", name: "Billing and kitchen", title: "Bill it. The kitchen has it.", text: "Take the order once. The bill, the kitchen and your records all get it, so nothing is shouted, lost or typed twice." },
  { id: "qr", name: "QR ordering", title: "Guests order from the table.", text: "They scan, pick and pay on their own phone. No app to install and no waiting for a menu or the bill." },
  { id: "online", name: "Your own online ordering", title: "Fewer orders lost to commission.", text: "Swiggy and Zomato find you new people. Give the ones who already know you a page of your own to order from." },
  { id: "gift", name: "Gift cards", title: "Sell Diwali before Diwali.", text: "Guests buy a gift card today and someone new walks in to spend it. You get paid first." },
  { id: "pass", name: "Subscriptions", title: "Regulars who pay upfront.", text: "Sell a monthly coffee or lunch pass. You know what is coming in before the month begins." },
  { id: "whatsapp", name: "WhatsApp marketing", title: "Bring them back.", text: "Send the right offer to guests who agreed to hear from you, on the app they already open all day." },
  { id: "bulk", name: "Office bulk orders", title: "Lunch for forty? Easy.", text: "Offices order ahead on one page and pay one bill. You cook knowing exactly how many." },
];

export const extras: { name: string; text: string }[] = [
  { name: "Loyalty points", text: "Every visit earns something towards the next one." },
  { name: "Google review requests", text: "Ask happy guests for a review at the right moment." },
  { name: "Menu changes", text: "Update a price or mark an item sold out everywhere at once." },
  { name: "Customer list", text: "See who visits, how often and who has stopped coming." },
  { name: "Stock", text: "Know what is running low before you run out." },
  { name: "Reports", text: "Check the day's sales from wherever you are." },
  { name: "Staff access", text: "Each person sees only the screens they need." },
  { name: "More than one outlet", text: "Compare all your cafes in one place." },
];

export const steps: { name: string; text: string }[] = [
  { name: "Tell us about your cafe", text: "Your menu, your tables and what you use today." },
  { name: "We set it up", text: "Your menu, QR codes, ordering page and offers, in your name and colours." },
  { name: "You start taking orders", text: "We train your team and stay on WhatsApp for questions." },
];

export type Plan = { id: string; name: string; price: number; forWhom: string; includes: { name: string; status: Status }[]; payLink?: string };

export const plans: Plan[] = [
  {
    id: "starter", name: "Starter", price: 499, forWhom: "Run the cafe", payLink: process.env.NEXT_PUBLIC_PAY_STARTER,
    includes: [
      { name: "QR ordering", status: "ready" },
      { name: "Kitchen screen", status: "ready" },
      { name: "Your own online ordering", status: "ready" },
      { name: "Menu and customer list", status: "ready" },
      { name: "Billing", status: "building" },
      { name: "Reports", status: "building" },
    ],
  },
  {
    id: "growth", name: "Growth", price: 999, forWhom: "Bring guests back", payLink: process.env.NEXT_PUBLIC_PAY_GROWTH,
    includes: [
      { name: "Everything in Starter", status: "building" },
      { name: "Gift cards", status: "building" },
      { name: "Coffee and lunch passes", status: "building" },
      { name: "WhatsApp marketing", status: "building" },
      { name: "Loyalty points", status: "building" },
      { name: "Google review requests", status: "building" },
    ],
  },
  {
    id: "pro", name: "Pro", price: 1999, forWhom: "Sell beyond the cafe", payLink: process.env.NEXT_PUBLIC_PAY_PRO,
    includes: [
      { name: "Everything in Growth", status: "building" },
      { name: "Office bulk orders", status: "building" },
      { name: "More than one outlet", status: "building" },
      { name: "Stock", status: "building" },
      { name: "Staff access", status: "building" },
    ],
  },
];

export const questions: { q: string; a: string }[] = [
  { q: "Is everything ready today?", a: "QR ordering, the kitchen screen, online ordering, the menu and the customer list work today. The other features are being finished. We give you a date for each one you need before you pay anything." },
  { q: "Can it replace my current POS?", a: "That is the plan. Until billing is finished you can run CafeOS beside your current POS, then switch when you are comfortable." },
  { q: "Do you take a commission?", a: "No. You pay the monthly price and nothing per order. Your payment company charges its own fee when a guest pays online." },
  { q: "Should I leave Swiggy and Zomato?", a: "No. Keep them for finding new guests, and move your regulars to your own page." },
  { q: "What do I need?", a: "An internet connection and any phone, tablet or laptop. We make the QR codes for your tables." },
  { q: "Can I stop?", a: "Yes. Plans run month to month. Tell us before your next renewal." },
];
