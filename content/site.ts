/**
 * Everything the site says about CafeOS lives here.
 * Change prices, features, questions and contact details in this file only.
 */

export const site = {
  name: "CafeOS",
  description:
    "Table QR ordering, a kitchen screen and every order in one place. Flat monthly plans for Indian cafes, with no commission on direct orders.",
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
  { group: "owner", plan: "starter", status: "soon", name: "Sales summary", detail: "See today's sales and orders without waiting for closing time." },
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

/** Screens of the sample app on the home page. `feature` must match a name in `features`. */
export type ScreenId =
  | "tables" | "kitchen" | "billing" | "online" | "orders"
  | "customers" | "loyalty" | "offers"
  | "menu" | "stock" | "staff" | "reports" | "outlets";

export type Screen = { id: ScreenId; name: string; feature: string; does: string; benefit: string; tryIt: string };

export const screenGroups: { name: string; screens: Screen[] }[] = [
  {
    name: "Take orders",
    screens: [
      { id: "tables", name: "Table ordering", feature: "Table QR ordering", does: "Guests scan a code and order from their own phone.", benefit: "Nobody waits for a menu, and your staff spend their time serving.", tryIt: "Add an item and place the order." },
      { id: "kitchen", name: "Kitchen", feature: "Kitchen screen", does: "Each order reaches the kitchen the moment it is placed.", benefit: "No shouting, no lost slips and no dish made twice.", tryIt: "Move an order from new to ready." },
      { id: "billing", name: "Counter billing", feature: "Counter billing", does: "Tap items, choose how the guest pays and close the bill.", benefit: "The queue moves faster and the total is always right.", tryIt: "Build a bill and charge it." },
      { id: "online", name: "Online ordering", feature: "Your own ordering page", does: "Your own page, with your name and menu, for pickup orders.", benefit: "Regulars order from you directly, so you keep the commission.", tryIt: "Type your cafe's name." },
      { id: "orders", name: "All orders", feature: "Order history", does: "Table, counter and online orders in one searchable list.", benefit: "Settle any bill question in seconds.", tryIt: "Search for a table or order number." },
    ],
  },
  {
    name: "Bring guests back",
    screens: [
      { id: "customers", name: "Customers", feature: "Customer list", does: "See who visits, how often and how much they spend.", benefit: "Notice when a good regular stops coming.", tryIt: "Sort by who has gone quiet." },
      { id: "loyalty", name: "Loyalty", feature: "Loyalty points", does: "Guests earn points on every order and spend them with you.", benefit: "Gives people a reason to choose you again.", tryIt: "Change the points, then redeem a reward." },
      { id: "offers", name: "WhatsApp offers", feature: "WhatsApp campaigns", does: "Send an offer to the guests who agreed to hear from you.", benefit: "Fill a slow afternoon without paying for ads.", tryIt: "Pick a group and send the offer." },
    ],
  },
  {
    name: "Run the cafe",
    screens: [
      { id: "menu", name: "Menu", feature: "Menu manager", does: "Change a price or mark an item sold out.", benefit: "Every table and your online page update at once. Nothing to reprint.", tryIt: "Switch an item off, then look at table ordering." },
      { id: "stock", name: "Stock", feature: "Stock tracking", does: "Ingredients go down as dishes sell.", benefit: "Reorder before you run out, not after.", tryIt: "Refill what is running low." },
      { id: "staff", name: "Staff", feature: "Staff roles and shifts", does: "Give each person only the screens they need.", benefit: "Your sales numbers stay with the people you choose.", tryIt: "Change someone's role." },
      { id: "reports", name: "Reports", feature: "Sales summary", does: "Sales, average bill and best sellers, as they happen.", benefit: "Know how the day is going from anywhere.", tryIt: "Take an order and watch this change." },
      { id: "outlets", name: "Outlets", feature: "All outlets in one view", does: "Compare every outlet side by side.", benefit: "See which one needs you today.", tryIt: "Tap an outlet to compare it." },
    ],
  },
];

export const screens = screenGroups.flatMap((g) => g.screens);

export type Question = { q: string; a: string; words: string };

/** `words` holds extra search terms, including common Hinglish. */
export const questions: Question[] = [
  { q: "Do you take a commission on orders?", a: "No. You pay the flat monthly price and nothing per direct order. Razorpay charges its own fee when a guest pays online.", words: "percent cut fee charge hidden kitna paisa razorpay gateway" },
  { q: "Should I leave Swiggy and Zomato?", a: "No. They bring people who have never heard of you. Use CafeOS for guests who already know you, so those orders come to you directly.", words: "delivery app aggregator stop replace switch" },
  { q: "Do my guests need to install an app?", a: "No. They scan the QR code and your menu opens in their phone's browser.", words: "download play store iphone android customer" },
  { q: "What do I need to get started?", a: "Your menu, an internet connection and any phone, tablet or laptop for the kitchen. You also need printed QR codes for your tables.", words: "hardware device machine printer tablet setup requirement kya chahiye wifi" },
  { q: "How does the free trial work?", a: "You get 14 days to use it in your cafe, and we don't ask for a card. If it isn't useful, don't subscribe.", words: "free demo test try card refund muft" },
  { q: "How do I pay for a plan?", a: "Pick your plan above and press the button under it. If online payment isn't open for that plan, we send you a payment link on WhatsApp.", words: "buy subscribe purchase upi subscription payment price cost kaise" },
  { q: "Can I change or stop my plan?", a: "Yes. Plans run month to month. Message us before your next renewal to move up, move down or stop.", words: "cancel upgrade downgrade contract lock yearly band" },
  { q: "What does “Coming soon” mean?", a: "That feature isn't available yet. Ask us where it stands before you subscribe, and choose your plan for what works today.", words: "ready available roadmap when launch kab" },
  { q: "What happens if the internet goes down?", a: "Table ordering and the kitchen screen need a connection. A phone hotspot is enough. Offline billing is coming soon.", words: "offline network wifi down power light" },
  { q: "I have more than one outlet. Can I use it?", a: "Yes. Each outlet has its own plan today. One view across all outlets is coming with Pro.", words: "multiple branch chain franchise second location" },
  { q: "Will you help me set it up?", a: "Yes. On the demo call we go through your menu, your tables and the kitchen screen with you.", words: "training onboarding support help install staff learn madad" },
];
