/**
 * Everything the site says about CafeOS lives here.
 * Change prices, features, questions and contact details in this file only.
 */

export const site = {
  name: "CafeOS",
  description:
    "Table QR ordering, a kitchen screen and your day's sales in one place. Flat monthly plans for Indian cafes, with no commission on direct orders.",
  /** Country code first, digits only. */
  phone: "918700942276",
  phoneDisplay: "+91 87009 42276",
  trialDays: 14,
};

export type PlanId = "starter" | "growth" | "pro";
/** "ready" = works in the product today. "soon" = shown with a Coming soon tag. */
export type Status = "ready" | "soon";

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  forWhom: string;
  payLink?: string;
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 499,
    forWhom: "One cafe that wants orders to flow from table to kitchen.",
    payLink: process.env.NEXT_PUBLIC_PAY_STARTER,
  },
  {
    id: "growth",
    name: "Growth",
    price: 999,
    forWhom: "Cafes that want regulars back more often.",
    payLink: process.env.NEXT_PUBLIC_PAY_GROWTH,
  },
  {
    id: "pro",
    name: "Pro",
    price: 1999,
    forWhom: "Brands running more than one outlet.",
    payLink: process.env.NEXT_PUBLIC_PAY_PRO,
  },
];

export type FeatureGroup = "guests" | "kitchen" | "counter" | "owner";

export const groups: { id: FeatureGroup; name: string }[] = [
  { id: "guests", name: "For your guests" },
  { id: "kitchen", name: "In the kitchen" },
  { id: "counter", name: "At the counter" },
  { id: "owner", name: "For you, the owner" },
];

export type Feature = {
  name: string;
  detail: string;
  group: FeatureGroup;
  plan: PlanId;
  status: Status;
};

export const features: Feature[] = [
  // Starter
  { group: "guests", plan: "starter", status: "ready", name: "Table QR ordering", detail: "Guests scan the code on their table, pick what they want and order. There is no app to install." },
  { group: "guests", plan: "starter", status: "ready", name: "Your own ordering page", detail: "A page with your name and menu. Share the link on Instagram, Google or WhatsApp." },
  { group: "guests", plan: "starter", status: "ready", name: "UPI and card payments", detail: "Guests pay online through Razorpay while ordering, or choose to pay at the counter." },
  { group: "guests", plan: "starter", status: "ready", name: "Live order status", detail: "Guests can see when their order is being made and when it is ready." },
  { group: "guests", plan: "starter", status: "soon", name: "Loyalty points", detail: "Points on every order, linked to a phone number, that guests can spend on their next visit." },
  { group: "kitchen", plan: "starter", status: "ready", name: "Kitchen screen", detail: "New orders appear on any phone, tablet or laptop. The kitchen marks each one as it moves along." },
  { group: "kitchen", plan: "starter", status: "soon", name: "Kitchen ticket printing", detail: "Print each order on a thermal printer." },
  { group: "counter", plan: "starter", status: "ready", name: "Menu manager", detail: "Change items, prices, add-ons and what is sold out. Guests see the update on your page." },
  { group: "counter", plan: "starter", status: "soon", name: "Counter billing", detail: "Take walk-in orders, split payments and hand over the right change." },
  { group: "counter", plan: "starter", status: "soon", name: "Offline billing", detail: "Keep billing when the internet drops, then sync when it returns." },
  { group: "owner", plan: "starter", status: "ready", name: "Sales summary", detail: "See today's sales and orders without waiting for closing time." },
  { group: "owner", plan: "starter", status: "ready", name: "Order history", detail: "Look up any order, whether it came from a table or online." },
  { group: "owner", plan: "starter", status: "ready", name: "Customer list", detail: "Know who orders from you, how often and how much they spend." },
  { group: "owner", plan: "starter", status: "soon", name: "Stock tracking", detail: "Ingredients go down as dishes sell, so you can reorder in time." },
  // Growth
  { group: "guests", plan: "growth", status: "soon", name: "Scratch cards", detail: "A small reward after an order, to give guests a reason to return." },
  { group: "owner", plan: "growth", status: "soon", name: "WhatsApp campaigns", detail: "Send an offer to guests who agreed to hear from you." },
  { group: "owner", plan: "growth", status: "soon", name: "Customer groups", detail: "Separate your regulars from people who have not visited in a while." },
  { group: "counter", plan: "growth", status: "soon", name: "Staff roles and shifts", detail: "Give each person the right access and match the cash at the end of a shift." },
  { group: "kitchen", plan: "growth", status: "soon", name: "Wastage and supplier orders", detail: "Record what was thrown away and what needs to be bought." },
  { group: "guests", plan: "growth", status: "soon", name: "Your own web address", detail: "Put your ordering page on your brand's domain." },
  // Pro
  { group: "owner", plan: "pro", status: "soon", name: "All outlets in one view", detail: "Compare sales across outlets from one dashboard." },
  { group: "counter", plan: "pro", status: "soon", name: "Swiggy and Zomato orders", detail: "See delivery app orders beside your direct ones." },
  { group: "owner", plan: "pro", status: "soon", name: "Tally and Zoho exports", detail: "Hand your accountant files they can use." },
  { group: "guests", plan: "pro", status: "soon", name: "Spin the wheel", detail: "A daily game with prizes you choose." },
];

/** The six main features, each explained with a small demo in components/tour-demos.tsx. All must be "ready". */
export type StoryId = "page" | "pay" | "kitchen" | "menu" | "customers" | "sales";
export type Story = { id: StoryId; feature: string; title: string; before: string; benefits: string[]; tryIt: string };

export const stories: Story[] = [
  {
    id: "page",
    feature: "Your own ordering page",
    title: "Regulars order from you directly",
    before: "Today, a regular who wants your coffee opens a delivery app, and you pay commission on someone who already knew you.",
    benefits: ["You keep the commission on every direct order", "Your name and colour, not a list of other cafes", "One link for Instagram, Google and WhatsApp"],
    tryIt: "Type your cafe's name",
  },
  {
    id: "pay",
    feature: "Table QR ordering and payments",
    title: "Guests order and pay without waiting",
    before: "Today, guests wait for a menu, wait to order, then wait again for the bill.",
    benefits: ["Your staff serve instead of writing orders down", "Guests can add one more coffee without calling anyone", "UPI, card or cash at the counter, and no app to install"],
    tryIt: "Tap the code to scan it",
  },
  {
    id: "kitchen",
    feature: "Kitchen screen and live status",
    title: "No shouted orders, no lost slips",
    before: "Today, a slip goes missing or someone mishears, and a dish gets made twice.",
    benefits: ["The kitchen reads exactly what the guest picked", "Everyone can see what is waiting and what is done", "Guests check their own phone instead of asking you"],
    tryIt: "Move the order along and watch the guest's phone",
  },
  {
    id: "menu",
    feature: "Menu manager",
    title: "Sold out? Switch it off in one tap",
    before: "Today, a price change means a new print, and guests order things you ran out of an hour ago.",
    benefits: ["No reprinting when a price changes", "Fewer apologies at the table", "Your QR menu and online page change together"],
    tryIt: "Change a price or switch something off",
  },
  {
    id: "customers",
    feature: "Customer list",
    title: "Know who your regulars are",
    before: "Today, your best guest could stop coming and nobody would notice.",
    benefits: ["See who visits most and who spends most", "Spot a regular who has gone quiet", "The list belongs to you, not to a delivery app"],
    tryIt: "Sort the list, then tap a guest",
  },
  {
    id: "sales",
    feature: "Sales summary and order history",
    title: "Know how today went before you close",
    before: "Today, you find out at night, after counting cash and adding up slips.",
    benefits: ["Check the day from your phone, wherever you are", "See which orders came from a table and which came online", "Find any order when a guest has a question"],
    tryIt: "Switch between table and online orders",
  },
];

export type Question = { q: string; a: string; words: string };

/** `words` holds extra search terms, including common Hinglish. */
export const questions: Question[] = [
  { q: "Do you take a commission on orders?", a: "No. You pay the flat monthly price and nothing per direct order. Razorpay charges its own fee when a guest pays online.", words: "percent cut fee charge hidden kitna paisa razorpay gateway" },
  { q: "Should I leave Swiggy and Zomato?", a: "No. They bring people who have never heard of you. Use CafeOS for guests who already know you, so those orders come to you directly.", words: "delivery app aggregator stop replace switch" },
  { q: "Do my guests need to install an app?", a: "No. They scan the QR code and your menu opens in their phone's browser.", words: "download play store iphone android customer" },
  { q: "What do I need to get started?", a: "Your menu, an internet connection and any phone, tablet or laptop for the kitchen. You also need printed QR codes for your tables.", words: "hardware device machine printer tablet setup requirement kya chahiye wifi" },
  { q: "How does the free trial work?", a: "You get 14 days to use it in your cafe, and we don't ask for a card. If it isn't useful, don't subscribe.", words: "free demo test try card refund muft" },
  { q: "How do I pay for a plan?", a: "Pick your plan above and press the button under your bill. If online payment isn't open for that plan, we send you a payment link on WhatsApp.", words: "buy subscribe purchase upi subscription payment price cost kaise" },
  { q: "Can I change or stop my plan?", a: "Yes. Plans run month to month. Message us before your next renewal to move up, move down or stop.", words: "cancel upgrade downgrade contract lock yearly band" },
  { q: "What does “Coming soon” mean?", a: "That feature isn't available yet. Ask us where it stands before you subscribe, and choose your plan for what works today.", words: "ready available roadmap when launch kab" },
  { q: "What happens if the internet goes down?", a: "Table ordering and the kitchen screen need a connection. A phone hotspot is enough. Offline billing is coming soon.", words: "offline network wifi down power light" },
  { q: "I have more than one outlet. Can I use it?", a: "Yes. Each outlet has its own plan today. One view across all outlets is coming with Pro.", words: "multiple branch chain franchise second location" },
  { q: "Will you help me set it up?", a: "Yes. On the demo call we go through your menu, your tables and the kitchen screen with you.", words: "training onboarding support help install staff learn madad" },
];
