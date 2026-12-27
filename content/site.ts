import type { IconName } from "@/components/icon";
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

export type FeatureId = "gift" | "whatsapp";
export type Feature = { id: FeatureId; name: string; title: string; text: string };

/** The scroll-through film at the top of the homepage, between the first scene and the last. Scenes are in lib/story. */
export const story: { id: "menu" | "kitchen" | "bill" | "app" | "gift"; name: string; title: string; text: string }[] = [
  { id: "menu", name: "Menu", title: "One scan. Your whole menu.", text: "Go on, tap what you'd like." },
  { id: "kitchen", name: "Kitchen", title: "The kitchen already has it.", text: "No shouting and no lost slips." },
  { id: "bill", name: "Bill", title: "The bill does itself.", text: "UPI, cash or card, with GST worked out. A sample bill." },
  { id: "app", name: "Your app", title: "Your own app. Your own colour.", text: "Tap the phone or pick a colour." },
  { id: "gift", name: "Gift cards", title: "Get paid before they visit.", text: "Gift cards and coffee passes. Tap the box." },
];
export const storyDishes = [{ photo: "cold", name: "Cold coffee", price: 150 }, { photo: "bun", name: "Bun maska", price: 80 }, { photo: "cappuccino", name: "Cappuccino", price: 170 }, { photo: "toast", name: "Cheese toast", price: 160 }, { photo: "chai", name: "Masala chai", price: 60 }, { photo: "sandwich", name: "Sandwich", price: 180 }];

/** The phone visitors can play with. It is in components/pocket.tsx. */
export const pocket = { title: "Your own app, in your colour.", text: "Your name on the icon. Guests keep it on their phone, with the menu, their stamps, passes and gifts inside.", pick: "Pick your cafe's colour", note: "Tap a dish, drag the pile, open the wallet. It's a demo, so nothing is ordered." };
export const pocketMenu: { name: string; price: number; photo: string; about: string }[] = [
  { name: "Cold coffee", price: 150, photo: "/food/cold.webp", about: "Shaken with ice, cocoa on top." },
  { name: "Cappuccino", price: 170, photo: "/food/cappuccino.webp", about: "Double shot, thick foam." },
  { name: "Bun maska", price: 80, photo: "/food/bun.webp", about: "Soft bun, cold butter." },
  { name: "Cheese toast", price: 160, photo: "/food/toast.webp", about: "Green chilli and lots of cheese." },
  { name: "Masala chai", price: 60, photo: "/food/chai.webp", about: "Boiled slowly with ginger." },
  { name: "Banana bread", price: 140, photo: "/food/banana.webp", about: "One loaf a day, still warm." },
  { name: "Filter coffee", price: 80, photo: "/food/filter.webp", about: "Strong, milky and frothy." },
  { name: "Sandwich", price: 180, photo: "/food/sandwich.webp", about: "Grilled, with mint chutney." },
];

/** Five real designs of a cafe's own website. Films of them are in public/sites. The phones are in components/sites.tsx. */
export const sites = { title: "A website they'll play with.", text: "Guests order from the page, book a table and pick up their usual. Choose one of five designs and make it yours.", note: "Real CafeOS websites. Meridian Cafe is a sample.", looks: [
  { id: "photo", name: "Film", line: "Your photo fills the screen and the scenes slide past." },
  { id: "bold", name: "Poster", line: "Huge letters in your colour, and cards that stack up." },
  { id: "quiet", name: "Journal", line: "Calm, with fine lettering and photos that unveil." },
  { id: "table", name: "Tabletop", line: "Photos on a table that guests can pick up and throw." },
  { id: "night", name: "After dark", line: "A light in a dark room that follows the finger." },
] };

/** The big feature blocks, in page order. Their cards are in components/feature-cards.tsx. */
export const features: Feature[] = [
  { id: "gift", name: "Gift cards", title: "Sell Diwali before Diwali.", text: "Guests buy a gift card today and someone new walks in to spend it. You get paid first." },
  { id: "whatsapp", name: "WhatsApp marketing", title: "Bring them back.", text: "Send the right offer to guests who agreed to hear from you, on the app they already open all day." },
];

/** Samples used by the demos. */
export const sampleMenu = [{ name: "Cold coffee", price: 150, photo: "/food/cold.webp" }, { name: "Masala chai", price: 60, photo: "/food/chai.webp" }, { name: "Bun maska", price: 80, photo: "/food/bun.webp" }];
export const orderStages = ["The kitchen has it", "Being made", "Ready for you"];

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
  { time: "11 am", title: "Someone orders ahead", text: "They pick a time on your own page, and it's ready when they walk in.", card: ["Pickup at 11:30", "₹460 paid"] },
  { time: "1:30 pm", title: "Full house, calm kitchen", text: "Tables order from their phones and the kitchen works from one list.", card: ["Kitchen", "6 orders in line"] },
  { time: "4 pm", title: "The quiet hour fills up", text: "One WhatsApp offer goes to guests who have not visited in a while.", card: ["Sent on WhatsApp", "Cold coffee, ₹50 off till 6"] },
  { time: "7 pm", title: "Someone buys a birthday gift", text: "They pick a gift card on your page. You are paid today, and a new guest visits later.", card: ["Gift card sold", "₹1,000"] },
  { time: "10 pm", title: "You close and go home", text: "The day's bills are already added up. No calculator and no pile of slips.", card: ["Today", "All bills in one place"] },
];

/** A fair comparison. Other systems differ, so say "many" or "ask", never "none". Keep our column in step with `plans`. */
export const compare: { what: string; big: string; pos: string; us: string; icon: IconName; colour: string; dark?: boolean; wide?: boolean }[] = [
  { what: "Taking bills", big: "Bills, even offline.", pos: "Strong. It is what they do best.", us: "Works today, even when the internet drops.", icon: "receipt", colour: "#d2400d", wide: true },
  { what: "Guests ordering by QR", big: "In every plan.", pos: "Many offer it. Ask if it costs extra.", us: "Works today.", icon: "table", colour: "#ffc55c", dark: true },
  { what: "Orders from your own page", big: "No commission.", pos: "Some offer it, often as an add-on.", us: "Works today.", icon: "bag", colour: "#2453a6" },
  { what: "Bringing guests back", big: "They come back.", pos: "It varies. Ask if it is a separate plan.", us: "Your own app, members, gift cards, passes and WhatsApp offers, together in Growth.", icon: "gift", colour: "#1f6b45", wide: true },
  { what: "Stock and more than one outlet", big: "Not yet.", pos: "Often available today.", us: "Being finished. We agree a date first.", icon: "gear", colour: "#dfe3dc", dark: true },
  { what: "Price", big: "From ₹499.", pos: "Ask for the yearly total with add-ons.", us: "Up to ₹1,999 a month, less by the year. All below.", icon: "coins", colour: "#85305f" },
];
export const verdict = "Need stock or many outlets today? A usual POS may suit you better for now. Want guests to order, gift and come back? That is what we build for.";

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

export const extras: { icon: IconName; name: string; text: string }[] = [
  { icon: "table", name: "Table bookings", text: "Guests ask for a table online. You say yes or no, and they see it straight away." },
  { icon: "bag", name: "Order ahead", text: "Regulars order on your own page and collect at a time they choose. No commission." },
  { icon: "guests", name: "Order together", text: "Friends at a table each choose on their own phone. It goes out as one." },
  { icon: "mic", name: "Speak the order", text: "Say two cappuccinos and a bun maska. Check it, then bill it." },
  { icon: "receipt", name: "Works without internet", text: "The counter keeps billing and catches up when you're back online." },
  { icon: "crown", name: "Members", text: "Know their birthday and their favourite, and give them a reason to return." },
  { icon: "events", name: "Events", text: "Sell seats for a tasting or a music night, and check guests in at the door." },
  { icon: "star", name: "Google review requests", text: "Ask every guest for a review, right after a good visit is over." },
  { icon: "coins", name: "What you really keep", text: "Sales, less ingredients, rent and wages, worked out every day." },
  { icon: "khata", name: "Khata", text: "Let regulars pay later, up to a limit you set." },
  { icon: "chef", name: "Staff access", text: "Each person sees only the screens they need." },
  { icon: "plus", name: "Simple to start", text: "Begin with bills and orders. Switch on the rest when you want it." },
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
      { name: "Office bulk orders", status: "building" },
      { name: "More than one outlet", status: "building" },
      { name: "Stock", status: "building" },
      { name: "Staff access", status: "ready" },
    ],
  },
];

export const questions: { q: string; a: string }[] = [
  { q: "Is everything ready today?", a: "Ordering, billing, the kitchen screen, reports, staff access, membership, gift cards, passes, review requests and WhatsApp offers work today. You send each offer from your own WhatsApp, one guest at a time. Office orders, stock and more than one outlet are being finished. We give you a date for each one you need before you pay anything." },
  { q: "Can it replace my current POS?", a: "Yes, for billing, day closing and kitchen slips. Stock isn't ready yet. Run CafeOS beside your current POS first, then switch when you are comfortable." },
  { q: "Do you take a commission?", a: "No. You pay for your plan and nothing per order. Your payment company charges its own fee when a guest pays online." },
  { q: "Should I leave Swiggy and Zomato?", a: "No. Keep them for finding new guests, and move your regulars to your own page." },
  { q: "What do I need?", a: "An internet connection and any phone, tablet or laptop. We make the QR codes for your tables." },
  { q: "Yearly or monthly?", a: `Yearly costs the same as ${12 - FREE_MONTHS} months, so ${FREE_MONTHS} are free, and your price can't change during it. Monthly is paid by autopay and suits you if you want to try CafeOS first. You can move to yearly at any time.` },
  { q: "Can I stop?", a: "Yes. Cancel monthly before your next payment and you aren't charged again. A yearly plan runs to the end of the year you paid for and doesn't renew by itself." },
];

/** Anna, the virtual guide. She must never claim to be a person. Everything she says about the product must stay true to the questions and plans above. */
type Pick = { label: string } & ({ next: "more" } | { plan: Plan["id"]; name: string; say: string });
export type Mood = "idle" | "wave" | "talk" | "point" | "cheer" | "think";
/** at: a scene of the film (0 to 6) or a place on the page. wait: she stays until the visitor has tried it, and answers with a line from react. {n} is where the visitor's name goes; recordings leave it out. */
export const guide: {
  name: string; role: string; psst: string; hello: string; met: string; shy: string; again: string; tickle: string[]; react: { dish: string[]; paint: string[]; gift: string };
  tour: { at: number | string; say: string; wait?: "dish" | "paint"; next?: string }[]; end: string;
  fit: Record<"start" | "more", { say: string; picks: Pick[] }>; form: string[]; formFix: string; formDone: string; askAgain: string; formNamed: string; asks: { q: string; a: string }[]; askMore: string;
} = {
  name: "Anna", role: "Virtual guide",
  psst: "Hi, I'm Anna. Want the tour?",
  hello: "I'm Anna, your virtual guide. What should I call you?",
  met: "Lovely to meet you{n}! Where shall we go first?", shy: "No problem at all. Where shall we go first?", again: "Good to see you again{n}. Where to next?",
  tickle: ["Hey, that tickles.", "Yes{n}? I'm listening.", "Again? You must be a regular."],
  react: {
    dish: ["Cold coffee. A classic.", "Bun maska! Extra butter, always.", "Cappuccino. Very smooth.", "Cheese toast. Yes, please.", "Chai! Now you're talking.", "A sandwich. Somebody's hungry."],
    paint: ["Orange. Warm and bold.", "Blue. Cool and calm.", "Green. Fresh, I like it.", "Plum! Now that's fancy."],
    gift: "Surprise! That one never gets old.",
  },
  tour: [
    { at: 1, say: "This is your menu on a guest's phone. Tap a dish. I won't judge.", wait: "dish", next: "Send to the kitchen" },
    { at: 2, say: "Your order beat us here. Nobody had to shout, and nobody lost a slip." },
    { at: 3, say: "And there's your bill, with GST worked out. Maths was never my thing." },
    { at: 4, say: "Your own app! Pick a colour. Go on, there's no wrong answer.", wait: "paint" },
    { at: 5, say: "Guests pay today and visit later. Tap the box, this is my favourite bit." },
    { at: "#compare .vs-switch", say: "How we compare, honest bits included. Flip any card you like." },
  ],
  end: "That's the tour{n}, and nobody got lost! What next?",
  fit: {
    start: { say: "Hmm, let me think. What matters most to you right now?", picks: [{ label: "Faster orders and bills", plan: "starter", name: "Starter", say: "Starter. Ordering, kitchen screen, billing and reports. Short and strong, like an espresso." }, { label: "Guests who come back", next: "more" }, { label: "Many outlets or stock", plan: "pro", name: "Pro", say: "Pro. But honestly, outlets, stock and office orders are still being finished. We agree a date with you before you pay." }] },
    more: { say: "I like you already. Gift cards, passes and WhatsApp offers too?", picks: [{ label: "Yes, all of it", plan: "growth", name: "Growth", say: "Growth, this one here. Everything in Starter, plus gift cards, passes, stamps and WhatsApp offers." }, { label: "Not yet", plan: "starter", name: "Starter", say: "Then start with Starter. Move up when your regulars start asking for gift cards." }] },
  },
  form: ["First, your name and email. Easy one.", "Now your cafe. Not open yet? A working name is fine.", "Tap what you want first. Greedy is allowed.", "Last one! Your number, and when to call. A real person rings you, not me."],
  formFix: "Nearly! Check the bit in red and try again.",
  formDone: "You did it! Our team will take it from here. I'm a little proud.",
  asks: [
    { q: "What if the internet drops?", a: "The counter keeps billing and catches up when you're back online. No panic, no spilled milk." },
    { q: "Do you take a commission?", a: "Zero per order. You pay for your plan. Your payment company charges its own fee when a guest pays online." },
    { q: "Do I need a new machine?", a: "No. Any phone, tablet or laptop with internet will do. We make the QR codes for your tables." },
    { q: "Should I leave Swiggy and Zomato?", a: "No, keep them for finding new guests. Then move your regulars to your own page." },
    { q: "Can I stop when I like?", a: "Yes. Cancel monthly before your next payment and you aren't charged again. A yearly plan runs to the end of the year you paid for." },
  ],
  askAgain: "Go on. I'm all ears.", formNamed: "I've filled in your name{n}. Now just your email.",
  askMore: "Ask away. If I don't know, a real person on WhatsApp will.",
};

/** A line without the visitor's name, as it is recorded. */
export const unnamed = (line: string) => line.replace("{n}", "");
export const greetings = ["Hello, night owl!", "Good morning!", "Good afternoon!", "Good evening!"];
/** Everything Anna can say. Each line has a recording in public/voice/, named by voiceFile() in lib/sound.ts. */
export const spoken = (): string[] => [
  ...greetings.map((g) => `${g} ${guide.hello}`), ...guide.tickle, ...guide.tour.map((t) => t.say), guide.end,
  guide.fit.start.say, guide.fit.more.say, ...Object.values(guide.fit).flatMap((f) => f.picks.flatMap((p) => ("say" in p ? [p.say] : []))),
  ...guide.form, guide.formFix, guide.formDone, ...guide.asks.map((a) => a.a), guide.askMore, guide.askAgain, guide.formNamed, guide.met, guide.shy, guide.again, ...guide.react.dish, ...guide.react.paint, guide.react.gift,
].map(unnamed);
