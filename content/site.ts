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

/** Samples used by the demos. */
export const sampleMenu = [{ name: "Cold coffee", price: 150 }, { name: "Masala chai", price: 60 }, { name: "Bun maska", price: 80 }];
export const orderStages = ["The kitchen has it", "Being made", "Ready for you"];
export const sampleBills: { name: string; price: number }[][] = [
  [{ name: "Cold coffee", price: 150 }, { name: "Chilli cheese toast", price: 160 }],
  [{ name: "Masala chai", price: 60 }, { name: "Bun maska", price: 80 }],
  [{ name: "Cappuccino", price: 170 }, { name: "Banana bread", price: 140 }],
];

/** The sign up: one question at a time. */
export const signUpSteps: { title: string; text: string }[] = [
  { title: "Who are we calling?", text: "Four quick questions. It takes under a minute." },
  { title: "Tell us about your cafe.", text: "Opening soon counts too." },
  { title: "What should we set up first?", text: "Pick as many as you like. We'll tell you what is ready today." },
  { title: "Where do we call you?", text: "A person from our team calls. No automated calls." },
];
export const needs = ["Billing and kitchen", "QR ordering", "Our own online ordering", "Gift cards and passes", "WhatsApp offers", "Office bulk orders"];
export const callTimes = [{ name: "Morning", when: "in the morning" }, { name: "Afternoon", when: "in the afternoon" }, { name: "Evening", when: "in the evening" }];
/** A promise. Change it if the team cannot keep it. */
export const replyTime = "within 1 working day";

/** One working day, hour by hour. */
export const day: { time: string; title: string; text: string; card: [string, string] }[] = [
  { time: "8:30 am", title: "Regulars walk past the queue", text: "They show their coffee pass, you tap once and hand over the cup.", card: ["Aditi's pass", "Coffee 8 of 10"] },
  { time: "11 am", title: "An office orders lunch", text: "Forty meals for Friday, on one bill, before you have bought the vegetables.", card: ["Office order", "40 meals, ₹4,800"] },
  { time: "1:30 pm", title: "Full house, calm kitchen", text: "Tables order from their phones and the kitchen works from one list.", card: ["Kitchen", "6 orders in line"] },
  { time: "4 pm", title: "The quiet hour fills up", text: "One WhatsApp offer goes to guests who have not visited in a while.", card: ["Sent on WhatsApp", "Cold coffee, ₹50 off till 6"] },
  { time: "7 pm", title: "Someone buys a birthday gift", text: "They pick a gift card on your page. You are paid today, and a new guest visits later.", card: ["Gift card sold", "₹1,000"] },
  { time: "10 pm", title: "You close and go home", text: "The day's bills are already added up. No calculator and no pile of slips.", card: ["Today", "All bills in one place"] },
];

/** Occasions a cafe can sell for. Samples to copy, not forecasts. */
export const occasions: { name: string; month: string; sell: string; message: string }[] = [
  { name: "New Year", month: "January", sell: "A 10 coffee pass", message: "New year, same favourite table. Get 10 coffees on one pass." },
  { name: "Valentine's Day", month: "February", sell: "A dinner for two gift card", message: "Sorted for the 14th? Send dinner for two in a minute." },
  { name: "Holi", month: "March", sell: "Thandai and snack boxes, ordered ahead", message: "Holi boxes are open. Order by Thursday, pick up before the colours start." },
  { name: "Friendship Day", month: "August", sell: "A treat a friend gift card", message: "Buy your best friend a coffee, even from another city." },
  { name: "Diwali", month: "October or November", sell: "Gift cards and office hampers", message: "Diwali gifting for your team? Tell us how many and we will pack them." },
  { name: "Christmas", month: "December", sell: "Plum cake pre-orders", message: "Plum cakes are baking. Reserve yours before they go." },
];

/** Shown beside the plans. Must match content/legal.ts. */
export const promises: { name: string; text: string }[] = [
  { name: "No lock-in", text: "Stop at the end of any month." },
  { name: "Full refund before setup", text: "Change your mind before we start and get everything back." },
  { name: "Agreed in writing", text: "You know what is included, and when, before you pay." },
  { name: "Your guests stay yours", text: "Leave with a copy of your menu, orders and guest list." },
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
