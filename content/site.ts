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

/** The first poster: three words, and one order that runs through them. Prices are the same in every poster. */
export const order = {
  words: ["Ordered.", "Cooked.", "Paid."], what: "The billing and ordering system for cafes.", ask: "Tap a dish and watch one order go through.",
  says: ["A guest taps it on their own phone.", "The kitchen has it the same second.", "Paid by UPI, and the GST is worked out."], done: "One tap. CafeOS did the rest.", day: "Your day so far", slip: "Paid by UPI",
};
/** The dishes in the posters. ground: the phone's colour. wall: the colour around it. word: the big name. All three change together when a guest swipes. */
export const dishes: { id: string; name: string; lines: string[]; price: number; about: string; ground: string; ink: string; word: string; wall: string; head: string; tall?: boolean }[] = [
  { id: "cold", name: "Cold coffee", lines: ["Cold", "coffee"], price: 160, about: "With ice and a little cocoa.", ground: "#d2400d", ink: "#fff", word: "#fff", wall: "#14392d", head: "#f6b03c", tall: true },
  { id: "cappuccino", name: "Cappuccino", lines: ["Cappuccino"], price: 150, about: "Double shot, thick foam.", ground: "#f6b03c", ink: "#141a17", word: "#141a17", wall: "#6d2350", head: "#f7b196" },
  { id: "bun", name: "Bun maska", lines: ["Bun", "maska"], price: 80, about: "Soft bun, cold butter.", ground: "#14392d", ink: "#fff", word: "#f6b03c", wall: "#d2400d", head: "#fff" },
  { id: "toast", name: "Cheese toast", lines: ["Cheese", "toast"], price: 160, about: "Green chilli, lots of cheese.", ground: "#a93209", ink: "#fff", word: "#f6b03c", wall: "#f7b196", head: "#8a2605" },
  { id: "chai", name: "Masala chai", lines: ["Masala", "chai"], price: 60, about: "Ginger, cardamom, a long boil.", ground: "#1f4b99", ink: "#fff", word: "#f7b196", wall: "#f6b03c", head: "#141a17", tall: true },
  { id: "sandwich", name: "Sandwich", lines: ["Sandwich"], price: 220, about: "Grilled, with green salad.", ground: "#f7b196", ink: "#141a17", word: "#a93209", wall: "#14392d", head: "#f7b196" },
  { id: "filter", name: "Filter coffee", lines: ["Filter", "coffee"], price: 80, about: "Strong and frothy.", ground: "#6d2350", ink: "#fff", word: "#f6b03c", wall: "#1f4b99", head: "#f6b03c" },
  { id: "banana", name: "Banana bread", lines: ["Banana", "bread"], price: 140, about: "One loaf a day, still warm.", ground: "#14392d", ink: "#fff", word: "#ffdc9c", wall: "#d2400d", head: "#ffdc9c" },
];
export const guests = { title: ["They scan.", "They order."], text: "Your menu opens on their own phone, with your name on it. There is no app to download and no commission on orders.", note: "A sample cafe. Nothing is ordered." };
export const today = { title: ["You see", "everything."], text: "Every table as it is now, and the money as it comes in. Bills keep working when the internet stops." };
export const back = { title: ["Paid today.", "Back again."], text: "Sell gift cards and coffee passes before a festival. Stamps, birthday treats and WhatsApp offers give guests a reason to return.", sell: "Sell it", sold: "sold today, before anyone visits", stamps: "Coffee number 8 is free", stamp: "Tap a cup to stamp it", full: "Free coffee!", note: "Samples. No money moves here." };
export const rest = { title: ["And the rest."] };

/** Five real designs of a cafe's own website. Films of them are in public/sites. The phones are in components/sites.tsx. */
export const sites = { title: ["Your own", "website."], text: "Guests order from it, book a table and pick up their usual. It goes on their phone as an app too. Choose one of five designs.", note: "Real CafeOS websites. Meridian Cafe is a sample.", looks: [
  { id: "photo", name: "Film", line: "Your photo fills the screen and the scenes slide past." },
  { id: "bold", name: "Poster", line: "Huge letters in your colour, and cards that stack up." },
  { id: "quiet", name: "Journal", line: "Calm, with fine lettering and photos that unveil." },
  { id: "table", name: "Tabletop", line: "Photos on a table that guests can pick up and throw." },
  { id: "night", name: "After dark", line: "A light in a dark room that follows the finger." },
] };

/** Samples used by the demos. */
export const sampleMenu = [{ name: "Cold coffee", price: 150, photo: "/food/cold.webp" }, { name: "Masala chai", price: 60, photo: "/food/chai.webp" }, { name: "Bun maska", price: 80, photo: "/food/bun.webp" }];
export const orderStages = ["The kitchen has it", "Being made", "Ready for you"];

/** The short form on the contact page: one question at a time. */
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

/** A fair comparison. Other systems differ, so say "many" or "ask", never "none". Keep our column in step with `plans`. */
export const compare: { what: string; pos: string; us: string }[] = [
  { what: "Taking bills", pos: "Strong. It is what they do best.", us: "Works today, even when the internet drops." },
  { what: "Guests ordering by QR", pos: "Many offer it. Ask if it costs extra.", us: "In every plan." },
  { what: "Orders from your own page", pos: "Some offer it, often as an add-on.", us: "In every plan, without commission." },
  { what: "Bringing guests back", pos: "It varies. Ask if it is a separate plan.", us: "Your own app, members, gift cards, passes and WhatsApp offers, together in Growth." },
  { what: "Orders from delivery apps", pos: "Often come in by themselves.", us: "Not yet. You add them at the counter." },
  { what: "Price", pos: "Ask for the yearly total with add-ons.", us: "From ₹499 to ₹1,999 a month. It's all below." },
];
export const verdict = "Do most of your orders come from delivery apps? A usual POS may suit you better for now. Want guests to order with you, gift and come back? That is what we build for.";

export const founder = {
  name: "Sumit",
  title: "Hi, I'm Sumit.",
  text: ["I'm building CafeOS so that small cafes get what the big chains have, without paying a commission to get it.", "When you sign up, you hear from me. I'll set it up with you, and you'll have my number if anything goes wrong."],
};

/** Shown beside the plans. Must match content/legal.ts. */
export const promises: { name: string; text: string }[] = [
  { name: "Stop when you like", text: "Monthly ends with the month. Yearly runs for the year you paid for." },
  { name: "Full refund before setup", text: "Change your mind before we start and get everything back." },
  { name: "Agreed in writing", text: "You know what is included, and when, before you pay." },
  { name: "Your guests stay yours", text: "Leave with a copy of your menu, orders and guest list." },
];

/** The rest of what CafeOS does, as a wall of words. Each row is made as wide as the page, so short rows are big. A tap on a word shows its sentence. */
export const extras: { name: string; text: string }[][] = [
  [{ name: "Stock", text: "Every sale takes off what it used, so you know what to buy before it runs out." }, { name: "Khata", text: "Let regulars pay later, up to a limit you set." }, { name: "Events", text: "Sell seats for a tasting or a music night, and check guests in at the door." }],
  [{ name: "Table bookings", text: "Guests ask for a table online. You say yes or no, and they see it straight away." }],
  [{ name: "Order ahead", text: "Regulars order on your own page and collect at a time they choose." }, { name: "Outlets", text: "One login opens all of them. Each keeps its own menu, staff and money." }],
  [{ name: "Home delivery", text: "Guests order from home and your own rider takes it. You set the charge and how far you go." }],
  [{ name: "Members", text: "Know their birthday and their favourite, and give them a reason to return." }, { name: "Order together", text: "Friends at a table each choose on their own phone. It goes out as one." }],
  [{ name: "Office orders", text: "A company asks for lunch for thirty. You send a price, and they say yes online." }],
  [{ name: "Speak the order", text: "Say two cappuccinos and a bun maska. Check it, then bill it." }],
  [{ name: "Google reviews", text: "Ask every guest for a review, right after the visit." }, { name: "Staff access", text: "Each person sees only the screens they need." }],
  [{ name: "What you keep", text: "Sales, less ingredients, rent and wages, worked out every day." }],
];

export const steps: { name: string; text: string }[] = [
  { name: "Tell us about your cafe", text: "Your menu, your tables and what you use today." },
  { name: "We set it up", text: "Your menu, QR codes, ordering page and offers, in your name and colours." },
  { name: "You start taking orders", text: "We train your team and stay on WhatsApp for questions." },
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
  { q: "Is everything ready today?", a: "Yes, everything in the plans works today. Two things to know: you send each WhatsApp offer from your own number, one guest at a time, and orders from delivery apps don't come in by themselves yet. Try all of it with Anna before you pay anything." },
  { q: "Can it replace my current POS?", a: "Yes, for billing, stock, day closing and kitchen slips. Run CafeOS beside your current POS first, then switch when you are comfortable." },
  { q: "Do you take a commission?", a: "No. You pay for your plan and nothing per order. Your payment company charges its own fee when a guest pays online." },
  { q: "Should I leave Swiggy and Zomato?", a: "No. Keep them for finding new guests, and move your regulars to your own page." },
  { q: "What do I need?", a: "An internet connection and any phone, tablet or laptop. We make the QR codes for your tables." },
  { q: "Yearly or monthly?", a: `Yearly costs the same as ${12 - FREE_MONTHS} months, so ${FREE_MONTHS} are free, and your price can't change during it. Monthly is paid by autopay and suits you if you want to try CafeOS first. You can move to yearly at any time.` },
  { q: "Can I stop?", a: "Yes. Cancel monthly before your next payment and you aren't charged again. A yearly plan runs to the end of the year you paid for and doesn't renew by itself." },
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

/** What she says on the homepage, in her bar at the bottom, one line for each poster (data-say). Keep them under 51 letters, so they fit beside her on a small phone. */
export const lines = {
  order: "I'm Anna. Tap a dish and watch where it goes.",
  guests: "This is your guest's phone. Order something.",
  today: "And this is you. Tap table two.",
  film: "All of it in half a minute, with sound.",
  sites: "They all take orders. Try another design.",
  back: "Sell a gift card. Then stamp that coffee card.",
  rest: "There's more. Tap any word.",
  plans: "Pay for ten months, use twelve.",
  questions: "Not here? A real person answers on WhatsApp.",
  founder: "That's Sumit. When you sign up, you hear from him.",
};

/** A line without the visitor's name, as it is recorded. */
export const unnamed = (line: string) => line.replace("{n}", "");
export const greetings = ["Hello, night owl!", "Good morning!", "Good afternoon!", "Good evening!"];
/** Everything Anna can say, apart from the demo's own lines. Each has a recording in public/voice/, named by voiceFile() in lib/sound.ts. */
export const spoken = (): string[] => [...greetings.map((g) => `${g} ${guide.hello}`), guide.formDone, ...guide.asks.map((a) => a.a), guide.askMore, ...Object.values(lines)].map(unnamed);
