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

/** The dishes on the homepage's table. The photos are in public/demo/cut. */
export const dishes: { photo: string; name: string; about: string; price: number }[] = [
  { photo: "cold", name: "Cold coffee", about: "Shaken with ice, a little cocoa on top", price: 160 },
  { photo: "cappuccino", name: "Cappuccino", about: "Double shot, thick foam", price: 150 },
  { photo: "chai", name: "Masala chai", about: "Ginger, cardamom and a long boil", price: 60 },
  { photo: "toast", name: "Chilli cheese toast", about: "Two slices, green chilli, too much cheese", price: 160 },
  { photo: "bun", name: "Bun maska", about: "Soft bun, a lot of butter", price: 80 },
];
/** One order on its way through the cafe: the five places visitors scroll through. What Anna says there is in `lines`. */
export const stops: { id: "table" | "kitchen" | "paid" | "home" | "night"; title: string; text: string }[] = [
  { id: "table", title: "They scan and order.", text: "No app, no waiting." },
  { id: "kitchen", title: "It’s already in your kitchen.", text: "No shouting, no lost slips." },
  { id: "paid", title: "Paid, straight to your bank.", text: "By UPI, cash or card." },
  { id: "home", title: "And they come back.", text: "For their stamps, gifts and passes." },
  { id: "night", title: "Your day, on one slip.", text: "What sold, when it was busy, and what you took." },
];

/** The film on the homepage: the real app, filmed in our sample cafe. The film itself is in public/video. */
export const film = { title: "See it in action.", text: "The real app in half a minute, in our sample cafe.", play: "Play with sound" };

/** Five real designs of a cafe's own website. Films of them are in public/sites. The phone is in components/sites.tsx. */
export const sites = { title: "Your own website comes with it.", text: "Guests order from it, book a table and find you. Pick one of five designs.", note: "Real CafeOS websites. Meridian Cafe is a sample.", looks: [
  { id: "bold", name: "Poster", line: "Huge letters in your colour." },
  { id: "photo", name: "Film", line: "Your photo fills the screen." },
  { id: "quiet", name: "Journal", line: "Calm, with fine lettering." },
  { id: "table", name: "Tabletop", line: "Photos guests can pick up." },
  { id: "night", name: "After dark", line: "A light that follows the finger." },
] };

type In = "Starter" | "Growth" | "Pro";
/** Everything there is, as a printed menu. The plan stands where the price would. Keep it in step with `plans` below and with the parts in content/tour.ts. */
export const card: { id: string; name: string; items: [name: string, text: string, plan: In][] }[] = [
  { id: "orders", name: "Orders", items: [["QR ordering", "Guests scan the table and order on their own phone.", "Starter"], ["Your own online ordering", "They order ahead and collect at a time they choose.", "Starter"], ["Order together", "Friends choose on their own phones. It goes out as one.", "Starter"], ["Table bookings", "They ask online, and you say yes or no.", "Starter"], ["Home delivery", "Your own rider, your charge, as far as you like.", "Starter"], ["Menu from a photo", "We read your menu. You check it, and it’s live.", "Starter"], ["Office orders", "A company asks for lunch for thirty. You send a price.", "Pro"]] },
  { id: "kitchen", name: "Kitchen", items: [["Kitchen screen", "Every order on one rail, oldest first.", "Starter"], ["Kitchen slips", "For those who like paper, on your own printer.", "Starter"], ["Sold out in one tap", "Every open menu knows within a minute.", "Starter"], ["Stock", "Every sale takes off what it used, so you know what to buy.", "Pro"]] },
  { id: "payments", name: "Payments", items: [["Bills with GST", "UPI, cash or card. On paper or on WhatsApp.", "Starter"], ["Works without internet", "The counter keeps billing and catches up later.", "Starter"], ["Speak the order", "Say two cappuccinos and a bun maska. Check it, then bill it.", "Starter"], ["Khata", "Regulars pay later, up to a limit you set.", "Starter"], ["Closing the day", "Count the cash. It tells you if something is missing.", "Starter"]] },
  { id: "guests", name: "Guests", items: [["Stamps and treats", "On their phone, in your own app. No paper cards.", "Growth"], ["Gift cards", "You are paid today, and someone new visits later.", "Growth"], ["Coffee and lunch passes", "Ten visits, paid up front.", "Growth"], ["WhatsApp offers", "To guests who said yes, from your own number.", "Growth"], ["Members and birthdays", "Member prices, and a treat in their birthday week.", "Growth"], ["Events", "Sell the seats, and check people in at the door.", "Growth"], ["Google review requests", "Every guest is asked, after the visit.", "Growth"]] },
  { id: "money", name: "Money", items: [["Sales and busy hours", "With a file for your accountant.", "Starter"], ["What you really keep", "Sales, less ingredients, rent and wages, every day.", "Starter"], ["Your day on one slip", "Print it, keep it, or send it to your partner.", "Starter"], ["More than one outlet", "One login opens all of them, side by side.", "Pro"], ["Staff access", "Each person sees only what they need.", "Pro"]] },
];

/** A fair comparison. Other systems differ, so say "many" or "ask", never "none". Keep our column in step with `plans`, and keep one honest "Not yet". */
export const compare: { what: string; pos: string; us: string }[] = [
  { what: "Taking bills", pos: "Strong. It is what they do best.", us: "Yes, even when the internet drops." },
  { what: "Guests ordering by QR", pos: "Many offer it. Ask if it costs extra.", us: "In every plan." },
  { what: "Orders from your own page", pos: "Some offer it, often as an add-on.", us: "In every plan, no commission." },
  { what: "Bringing guests back", pos: "It varies. Ask if it is a separate plan.", us: "Stamps, gifts, passes and WhatsApp offers, in Growth." },
  { what: "Orders from delivery apps", pos: "Often come in by themselves.", us: "Not yet. You add them at the counter for now." },
  { what: "Price", pos: "Ask for the yearly total with add-ons.", us: "From ₹499 a month. All prices are below." },
];
export const verdict = "Do most of your orders come from delivery apps? A usual POS may suit you better for now.";

/** The short form on the contact page: one question at a time. */
export const signUpSteps: { title: string; text: string }[] = [
  { title: "Who are we calling?", text: "Four quick questions. It takes under a minute." },
  { title: "Tell us about your cafe.", text: "Opening soon counts too." },
  { title: "What should we set up first?", text: "Pick as many as you like. We’ll tell you what is ready today." },
  { title: "Where do we call you?", text: "A person from our team calls. No automated calls." },
];
export const needs = ["Billing and kitchen", "QR ordering", "Our own online ordering", "Gift cards and passes", "WhatsApp offers", "Office bulk orders"];
export const callTimes = [{ name: "Morning", when: "in the morning" }, { name: "Afternoon", when: "in the afternoon" }, { name: "Evening", when: "in the evening" }];
/** A promise. Change it if the team cannot keep it. */
export const replyTime = "within 1 working day";

export const founder = {
  name: "Sumit",
  title: "Hi, I’m Sumit.",
  text: ["I’m building CafeOS so that small cafes get what the big chains have, without paying a commission to get it.", "When you sign up, you hear from me. I’ll set it up with you, and you’ll have my number if anything goes wrong."],
};

/** Shown beside the plans. Must match content/legal.ts. */
export const promises: { name: string; text: string }[] = [
  { name: "Stop when you like", text: "Monthly ends with the month. Yearly runs for the year you paid for." },
  { name: "Full refund before setup", text: "Change your mind before we start and get everything back." },
  { name: "Agreed in writing", text: "You know what is included, and when, before you pay." },
  { name: "Your guests stay yours", text: "Leave with a copy of your menu, orders and guest list." },
];

export type Plan = { id: string; name: string; price: number; forWhom: string; includes: { name: string; status: Status }[]; payLinks?: { yearly?: string; monthly?: string } };
/** Months a yearly plan gets free. The prices, the deal and the policy pages all follow this. */
export const FREE_MONTHS = 2;

export const plans: Plan[] = [
  {
    id: "starter", name: "Starter", price: 499, forWhom: "Run the cafe", payLinks: { yearly: process.env.NEXT_PUBLIC_PAY_STARTER_YEARLY, monthly: process.env.NEXT_PUBLIC_PAY_STARTER_MONTHLY },
    includes: [
      { name: "QR ordering", status: "ready" },
      { name: "Kitchen screen", status: "ready" },
      { name: "Your own online ordering", status: "ready" },
      { name: "Menu and customer list", status: "ready" },
      { name: "Billing", status: "ready" },
      { name: "Reports", status: "ready" },
    ],
  },
  {
    id: "growth", name: "Growth", price: 999, forWhom: "Bring guests back", payLinks: { yearly: process.env.NEXT_PUBLIC_PAY_GROWTH_YEARLY, monthly: process.env.NEXT_PUBLIC_PAY_GROWTH_MONTHLY },
    includes: [
      { name: "Everything in Starter", status: "ready" },
      { name: "Gift cards", status: "ready" },
      { name: "Coffee and lunch passes", status: "ready" },
      { name: "WhatsApp marketing", status: "ready" },
      { name: "Members, stamps and birthday treats", status: "ready" },
      { name: "Google review requests", status: "ready" },
    ],
  },
  {
    id: "pro", name: "Pro", price: 1999, forWhom: "Sell beyond the cafe", payLinks: { yearly: process.env.NEXT_PUBLIC_PAY_PRO_YEARLY, monthly: process.env.NEXT_PUBLIC_PAY_PRO_MONTHLY },
    includes: [
      { name: "Everything in Growth", status: "ready" },
      { name: "Office bulk orders", status: "ready" },
      { name: "More than one outlet", status: "ready" },
      { name: "Stock", status: "ready" },
      { name: "Staff access", status: "ready" },
    ],
  },
];

export const questions: { q: string; a: string }[] = [
  { q: "Is everything ready today?", a: "Yes, everything in the plans works today. Two things to know: you send each WhatsApp offer from your own number, one guest at a time, and orders from delivery apps don’t come in by themselves yet. Try all of it with Anna before you pay anything." },
  { q: "Can it replace my current POS?", a: "Yes, for billing, stock, day closing and kitchen slips. Run CafeOS beside your current POS first, then switch when you are comfortable." },
  { q: "Do you take a commission?", a: "No. You pay for your plan and nothing per order. Your payment company charges its own fee when a guest pays online." },
  { q: "Should I leave Swiggy and Zomato?", a: "No. Keep them for finding new guests, and move your regulars to your own page." },
  { q: "What do I need?", a: "An internet connection and any phone, tablet or laptop. We make the QR codes for your tables." },
  { q: "Yearly or monthly?", a: `Yearly costs the same as ${12 - FREE_MONTHS} months, so ${FREE_MONTHS} are free, and your price can’t change during it. Monthly is paid by autopay and suits you if you want to try CafeOS first. You can move to yearly at any time.` },
  { q: "Can I stop?", a: "Yes. Cancel monthly before your next payment and you aren’t charged again. A yearly plan runs to the end of the year you paid for and doesn’t renew by itself." },
];

export type Mood = "idle" | "wave" | "talk" | "point" | "cheer" | "think";
/** Anna, the virtual guide. She must never claim to be a person. Everything she says about the product must stay true to the questions and plans above.
 * These lines are for the guided demo (content/tour.ts has the rest of it). {n} is where the visitor's name goes; recordings leave it out. */
export const guide = {
  name: "Anna", role: "Virtual guide",
  hello: "I'm Anna, your virtual guide. What should I call you?",
  formDone: "You did it! Our team will take it from here. I'm a little proud.",
  asks: [
    { q: "What if the internet drops?", a: "The counter keeps billing and catches up when you're back online. No panic, no spilled milk." },
    { q: "Do you take a commission?", a: "Zero per order. You pay for your plan. Your payment company charges its own fee when a guest pays online." },
    { q: "Do I need a new machine?", a: "No. Any phone, tablet or laptop with internet will do. We make the QR codes for your tables." },
    { q: "Should I leave Swiggy and Zomato?", a: "No, keep them for finding new guests. Then move your regulars to your own page." },
    { q: "Can I stop when I like?", a: "Yes. Cancel monthly before your next payment and you aren't charged again. A yearly plan runs to the end of the year you paid for." },
  ] as { q: string; a: string }[],
  askMore: "Ask away. If I don't know, a real person on WhatsApp will.",
};
/** What she says on the homepage, in her bar at the bottom, one line for each place. Keep them under 66 letters, so they fit beside her on a small phone. */
export const lines: Record<(typeof stops)[number]["id"] | "film" | "sites" | "card" | "compare" | "plans" | "founder" | "questions" | "end", string> = {
  table: "I'm Anna. Table four is hungry. Swipe, then tap the plus.",
  kitchen: "Nobody ran, and nobody shouted. Tap Start, then Ready.",
  paid: "When the money is in your account, one tap. We never touch it.",
  home: "A few weeks later. One more stamp and the card is full. Go on.",
  night: "Keep it, or send it to your partner. This one is my favourite.",
  film: "This is the real app, in half a minute. I come in at the end.",
  sites: "They all take orders. Tap a name to try another design.",
  card: "This is everything, on one card. Tap a word to turn it over.",
  compare: "How we compare. The honest bit is in there too.",
  plans: "Ten months paid, twelve months used. There's nothing to pay now.",
  founder: "That's Sumit. When you sign up, you hear from him.",
  questions: "If yours isn't here, a real person on WhatsApp will answer.",
  end: "Your sign is still empty. Shall we put your name on it?",
};

/** A line without the visitor's name, as it is recorded. */
export const unnamed = (line: string) => line.replace("{n}", "");
export const greetings = ["Hello, night owl!", "Good morning!", "Good afternoon!", "Good evening!"];
/** Everything Anna can say, apart from the demo's own lines. Each has a recording in public/voice/, named by voiceFile() in lib/sound.ts. */
export const spoken = (): string[] => [...greetings.map((g) => `${g} ${guide.hello}`), guide.formDone, ...guide.asks.map((a) => a.a), guide.askMore, ...Object.values(lines)].map(unnamed);
