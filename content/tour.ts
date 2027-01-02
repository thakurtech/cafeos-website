import { FREE_MONTHS, guide, plans } from "./site.ts";

/** The guided demo: what Anna shows, in what order, and every word she says. Plain words, no jokes. The screens are the real app (see AGENTS.md, "The guided demo").
 * Every line in here has a recording. If you change one, record it again (npm test tells you which). Keep lines under about 95 letters, so they fit beside her on a phone. */
export type Device = "guest" | "kitchen" | "owner";
export type Want = "guests" | "speed" | "fees";
/** What she does when someone says "Show me". Things are named by CSS, by their words (`button::Start`), or one inside the other (`.card::31 >> .btn`). */
export type Act = ["tap" | "maybe" | "slide" | "scroll" | "go", string] | ["wait", number] | ["on", Device] | /** Puts what the app has printed on the table. */ ["paper"];
export type Step = {
  say: string; on: Device;
  /** Opens this page first. {slug}, {token}, {order}, {ask} (an office order), {dish} (the one that is nearly gone) and {last} (last month) are filled in. */ go?: string;
  /** Something that has to be true before it starts. "bare" is an empty shelf, "week" the same shelf a week later. An office has "asked", we "offered" a price, or they "agreed"; "form" fills in who they are. "second" is another outlet, which is there only for its part. */
  first?: "regular" | "home" | "packed" | "cook" | "pay" | "bare" | "week" | "form" | "asked" | "offered" | "agreed" | "second";
  /** What she points at. With several, the last one that is on the screen, so she follows along when it takes more than one tap. */ point?: string | string[]; /** What she scrolls to. */ see?: string; /** What happens by itself once the page is there. */ auto?: Act[]; /** How long the page is seen before she points, in milliseconds. */ wait?: number;
  /** Goes on by itself once this is true: something is on the screen, a page is open, the database says so, or a link was opened. */ done?: { has?: string; at?: string; sql?: string; leave?: true };
  /** Typed for them when it is empty, so nobody has to fill in a made-up guest. */ fill?: [string, string][]; /** Stays after it is done, so they can play with it. */ stay?: true; show?: Act[]; pick?: "design";
  /** A page of our own instead of a screen of the app. */ sheet?: "sums" | "menu";
};
export type Part = { id: string; name: string; /** Its short name in the row at the top. */ tab: string; plan: "starter" | "growth" | "pro"; /** The part that naturally follows. */ then?: string; /** Where the guest is, when it isn't a table. */ at?: "home" | "office"; /** Whose phone it is, when it isn't a guest's. */ who?: string; steps: Step[] };

/** One ticket on the orders or the kitchen screen, and the word at the top of it on a phone. */
const ticket = (button: string) => `.jb[data-n="{order}"] >> .btn::${button}`, tab = (word: string) => `.jb-tabs button::${word}`;
const order: Act[] = [["tap", ".pm-plus||.pm-take"], ["wait", 650], ["tap", ".pm-bar"], ["wait", 800], ["slide", ".sl button"]];

export const parts: Part[] = [
  { id: "site", name: "Your website", tab: "Website", plan: "starter", at: "home", steps: [
    { say: "This is your website. Same menu, five designs. Try one that feels like your place.", on: "guest", go: "/{slug}", pick: "design" },
    { say: "People can order right here, book a table, or find the way to you.", on: "guest" },
  ] },
  { id: "order", name: "A guest orders", tab: "At the table", plan: "starter", then: "kitchen", steps: [
    { say: "You're at table four and you scanned the code. Swipe to something nice, then tap the plus.", on: "guest", go: "/q/Table004", point: [".pm-go:not(.back)", ".pm-plus"], wait: 1500, done: { has: ".pm-bar" }, show: [["tap", ".pm-go:not(.back)"], ["wait", 900], ["tap", ".pm-plus"]] },
    { say: "Good taste. Now open your order.", on: "guest", point: ".pm-bar", done: { has: "dialog[open] .sl" }, show: [["tap", ".pm-bar"]] },
    { say: "Slide it across. No app to install, no waiter to find.", on: "guest", point: ".sl", done: { at: "/o/" }, show: [["slide", ".sl button"]] },
  ] },
  { id: "mine", name: "Your menu, from a photo", tab: "Menu photo", plan: "starter", then: "order", steps: [
    { say: "Nobody has to type your menu. I read it from a photo. Try yours, or watch me do this one.", on: "guest", sheet: "menu" },
    { say: "There it is, on your guest's phone. In the app you check it once, and it's live.", on: "guest", go: "/q/Table004" },
  ] },
  { id: "kitchen", name: "Your kitchen", tab: "Kitchen screen", plan: "starter", then: "pay", steps: [
    { say: "And there it is, in your kitchen. Nobody ran, nobody shouted. Tap Start cooking.", on: "kitchen", first: "cook", go: "/app/kitchen", point: [tab("cooking"), ticket("")], done: { sql: "status in ('making','ready','done')" }, show: [["tap", ticket("")]] },
    { say: "The guest can see it's being made. When the food is up, tap It's ready.", on: "kitchen", point: [tab("cooking"), ticket("ready")], done: { sql: "status in ('ready','done')" }, show: [["maybe", tab("cooking")], ["wait", 500], ["tap", ticket("ready")]] },
    { say: "Their phone says it's ready. Nobody has to ask at the counter.", on: "guest", go: "/o/{token}" },
  ] },
  { id: "pay", name: "Getting paid", tab: "UPI", plan: "starter", steps: [
    { say: "They pay from the table, by UPI, straight into your bank account. We never touch it.", on: "guest", first: "pay", go: "/o/{token}", point: "button::I have paid by UPI", done: { sql: "pay_status in ('claimed','paid')" }, show: [["tap", "button::I have paid by UPI"]] },
    { say: "You see who paid. When the money is in your account, one tap.", on: "owner", go: "/app/orders", point: [tab("to pay"), ticket("here")], done: { sql: "pay_status = 'paid'" }, show: [["maybe", tab("to pay")], ["wait", 500], ["tap", ticket("here")]] },
    { say: "Paid. And look, a little something on their phone. Go on, scratch it.", on: "guest", go: "/o/{token}", point: ".scratch-box", done: { has: ".scratch-box.open" }, stay: true, show: [["tap", "button::Show me without scratching"]] },
  ] },
  { id: "back", name: "Guests come back", tab: "Regulars", plan: "growth", then: "offers", at: "home", steps: [
    { say: "Let's skip a few weeks. This guest is a regular now, and your app is on their phone.", on: "guest", first: "regular", go: "/{slug}/app" },
    { say: "Stamps, treats and the usual, all waiting. One more visit and the card is full.", on: "guest", see: ".wallet" },
    { say: "And it remembers. Their usual is the first thing they see: one tap, and it's in.", on: "guest", go: "/{slug}/order", point: ".pm-take", done: { has: ".pm-bar" }, stay: true, show: [["tap", ".pm-take"]] },
  ] },
  { id: "offers", name: "WhatsApp offers", tab: "WhatsApp offers", plan: "growth", steps: [
    { say: "Some regulars have gone quiet. Pick who, and the message is already written.", on: "owner", go: "/app/customers/offers", point: "button::Start with", done: { has: ".offer-go .btn" }, show: [["tap", "button::Start with"]] },
    { say: "It goes from your own WhatsApp, one guest at a time. Open one and see.", on: "owner", point: ".offer-go .btn", done: { leave: true }, stay: true, show: [["tap", ".offer-go .btn"]] },
  ] },
  { id: "gifts", name: "Gift cards and passes", tab: "Gift cards", plan: "growth", at: "home", steps: [
    { say: "Someone's birthday? A friend buys a gift card here, and you are paid today.", on: "guest", go: "/{slug}/app/gift" },
    { say: "Or a pass for ten visits. You get the money now, and they come back ten times.", on: "guest", go: "/{slug}/app/passes" },
  ] },
  { id: "delivery", name: "Home delivery", tab: "Delivery", plan: "starter", at: "home", steps: [
    { say: "Some days they stay home. They order here, and your own rider takes it.", on: "guest", first: "home", go: "/{slug}/order", point: [".pm-plus||.pm-take", ".pm-bar", "dialog[open] .sl"], done: { at: "/o/" }, fill: [["dialog[open] input[name=name]", "Riya"], ["dialog[open] input[name=phone]", "0000000077"]], show: order },
    { say: "It's packed, and the address is on it. Send it out.", on: "owner", first: "packed", go: "/app/orders", point: [tab("ready"), ticket("send it out"), "dialog[open] .riders button"], done: { sql: "out_at is not null" }, show: [["maybe", tab("ready")], ["wait", 500], ["tap", ticket("send it out")], ["wait", 450], ["tap", "dialog[open] .riders button"]] },
    { say: "The guest sees it leave. No commission to anyone, only your own delivery charge.", on: "guest", go: "/{slug}/o/{token}" },
  ] },
  { id: "day", name: "Your home screen", tab: "Today", plan: "starter", then: "money", steps: [
    { say: "This is your home screen. What you took today, and only the things that need you.", on: "owner", go: "/app/today" },
    { say: "At closing time, print your day. This is my favourite button.", on: "owner", point: ".day-slot", done: { has: "dialog[open]" }, show: [["tap", ".day-slot"]] },
    { say: "Keep it, or send it to your partner. You can hide the money with one tap.", on: "owner" },
  ] },
  { id: "money", name: "What you keep", tab: "What you keep", plan: "starter", steps: [{ say: "Rent, wages and milk go in once. Then this tells you what you really keep.", on: "owner", go: "/app/money?month={last}" }] },
  { id: "counter", name: "The counter", tab: "Counter", plan: "starter", steps: [
    { say: "Walk-ins? Tap what they take, then tap Cash. That's the whole bill.", on: "owner", go: "/app", point: [".bl-dish", ".bl-panel button::Cash"], done: { has: ".bl-panel.paid" }, stay: true, show: [["tap", ".bl-dish"], ["wait", 700], ["tap", ".bl-panel button::Cash"]] },
    { say: "No internet? It keeps billing, and sends everything when you're back online.", on: "owner" },
  ] },

  { id: "menu", name: "Menu and prices", tab: "Menu", plan: "starter", steps: [{ say: "Your menu. Change a price here, and every table sees it at once.", on: "owner", go: "/app/menu" }] },
  { id: "tables", name: "Tables and QR codes", tab: "Tables", plan: "starter", steps: [{ say: "Your tables right now. Who's sitting, who's eating, and who hasn't paid.", on: "owner", go: "/app/tables" }] },
  { id: "guests", name: "Guest list", tab: "Guest list", plan: "starter", steps: [{ say: "Everyone who left a number. What they like, and who hasn't been in for a while.", on: "owner", go: "/app/customers" }] },
  { id: "sales", name: "Sales and busy hours", tab: "Sales", plan: "starter", steps: [{ say: "Best sellers and busy hours, and a file for your accountant.", on: "owner", go: "/app/sales" }] },
  { id: "bookings", name: "Table bookings", tab: "Bookings", plan: "starter", steps: [{ say: "Guests ask for a table on your website. You say yes or no here.", on: "owner", go: "/app/bookings" }] },
  { id: "khata", name: "Khata", tab: "Khata", plan: "starter", steps: [{ say: "The notebook by the till, without the notebook. Regulars pay when they settle up.", on: "owner", go: "/app/khata" }] },
  { id: "close", name: "Closing the day", tab: "Day end", plan: "starter", steps: [{ say: "Count the cash at night. It tells you if something is missing.", on: "owner", go: "/app/close" }] },
  { id: "members", name: "Members and birthdays", tab: "Birthdays", plan: "growth", steps: [{ say: "Your regulars by name, with their birthdays. So the free cake is never late.", on: "owner", go: "/app/members" }] },
  { id: "rewards", name: "Rewards", tab: "Rewards", plan: "growth", steps: [{ say: "You decide what is free, and how often. It stops at your limit.", on: "owner", go: "/app/rewards" }] },
  { id: "passport", name: "Tasting passport", tab: "Passport", plan: "growth", at: "home", steps: [{ say: "A tasting passport. New dishes earn a treat, so they try more than the usual.", on: "guest", first: "regular", go: "/{slug}/app/passport" }] },
  { id: "events", name: "Events", tab: "Events", plan: "growth", at: "home", steps: [{ say: "Open mic night? Sell the seats here, and check people in at the door.", on: "guest", go: "/{slug}/app/events" }] },
  { id: "settings", name: "Staff, printer and GST", tab: "Staff and GST", plan: "starter", steps: [{ say: "Staff, printer, tax and opening hours. Set it once, then forget it.", on: "owner", go: "/app/settings" }] },
  { id: "stock", name: "Stock", tab: "Stock", plan: "pro", steps: [
    { say: "Nobody likes typing in stock, so it starts from your menu. Tap this and see.", on: "owner", first: "bare", go: "/app/stock", point: ["button::Start from my menu", "dialog[open] .op-foot .btn"], done: { sql: "exists (select 1 from recipes)" }, show: [["tap", "button::Start from my menu"], ["wait", 2200], ["tap", "dialog[open] .op-foot .btn"]] },
    { say: "A week later. What's nearly gone, how long it lasts, and what to buy.", on: "owner", first: "week", go: "/app/stock" },
    { say: "Only one of these left. Tap minus, as if you've just sold it.", on: "owner", go: "/app/stock", point: ".kp-dishes li::{dish} >> .stepper button", done: { sql: "exists (select 1 from items where left_now = 0)" }, show: [["tap", ".kp-dishes li::{dish} >> .stepper button"]] },
    { say: "Sold out on every phone, by itself. Nobody has to say sorry at the table.", on: "guest", go: "/q/Table004", auto: [["tap", ".pm-rail button::{dish}"]] },
  ] },
  { id: "office", name: "Office orders", tab: "Office orders", plan: "pro", at: "office", who: "Someone at an office", steps: [
    { say: "An office near you wants food for twenty-five. They choose it here and ask your price.", on: "guest", first: "form", go: "/{slug}/office", wait: 2600, point: [".of-add", ".of[data-next=when] .bk-times button", ".of-bar .btn::Ask for a price"], done: { at: "/office/" }, show: [["tap", ".of-add"], ["wait", 700], ["tap", ".bk-times button::1:00 pm||.bk-times button"], ["wait", 700], ["tap", ".of-bar .btn::Ask for a price"]] },
    { say: "You see who asks, what they'd like, and when. Check it, and send your price.", on: "owner", first: "asked", go: "/app/office", point: [".order-card button::Send a price", "dialog[open] .btn::Send this price"], done: { sql: "exists (select 1 from office_orders where token = '{ask}' and status <> 'asked')" }, show: [["tap", ".order-card button::Send a price"], ["wait", 900], ["tap", "dialog[open] .btn::Send this price"]] },
    { say: "They say yes on their own phone. No calls back and forth.", on: "guest", first: "offered", go: "/{slug}/office/{ask}", point: "button::Yes, order it", done: { sql: "exists (select 1 from office_orders where token = '{ask}' and status = 'agreed')" }, show: [["tap", "button::Yes, order it"]] },
    { say: "Now it's an order. Your kitchen sees it coming, and when to start.", on: "kitchen", first: "agreed", go: "/app/kitchen", point: "details.jb-later:not([open]) summary", done: { has: "details.jb-later[open]" }, stay: true, show: [["tap", "details.jb-later summary"]] },
  ] },
  { id: "outlets", name: "More than one outlet", tab: "Outlets", plan: "pro", steps: [
    { say: "Two places, one login. Both days side by side, and where someone needs you.", on: "owner", first: "second", go: "/app/outlets" },
    { say: "Open the other one with one tap. Its menu, staff and money stay its own.", on: "owner", go: "/app/outlets", point: ".ou .btn::Open this", done: { at: "/app/today" }, stay: true, show: [["tap", ".ou .btn::Open this"]] },
  ] },
  { id: "savings", name: "Your savings", tab: "Savings", plan: "starter", steps: [{ say: "Let's do your own numbers. Slide these until they look like a normal day.", on: "owner", sheet: "sums" }] },
];
/** The menu at the bottom: the way of one order through the cafe. Every part is in exactly one of them. */
export const chapters: { id: string; name: string; parts: string[] }[] = [
  { id: "orders", name: "Orders", parts: ["order", "mine", "site", "delivery", "office", "bookings", "menu", "tables"] },
  { id: "kitchen", name: "Kitchen", parts: ["kitchen", "stock"] },
  { id: "payments", name: "Payments", parts: ["pay", "counter", "khata", "close"] },
  { id: "guests", name: "Guests", parts: ["back", "offers", "gifts", "rewards", "members", "passport", "events", "guests"] },
  { id: "money", name: "Money", parts: ["day", "money", "sales", "savings", "outlets", "settings"] },
];
/** One order from start to finish. It plays by itself, one scene for each word in the menu, so people learn the menu by watching. */
export const story: { on: Device; where: string; at?: Part["at"]; say: string; first?: Step["first"]; go: string; act: Act[] }[] = [
  { on: "guest", where: "Table 4, 8:40 pm", say: "Someone sits down at table four, scans the code and orders. No app, no waiting.", go: "/q/Table004", act: [["wait", 1900], ["tap", ".pm-go:not(.back)"], ["wait", 900], ["tap", ".pm-plus"], ["wait", 800], ["tap", ".pm-bar"], ["wait", 900], ["slide", ".sl button"], ["wait", 1700]] },
  { on: "kitchen", where: "Your kitchen, the same minute", say: "It's in your kitchen before they've put the phone down. Start, then ready.", first: "cook", go: "/app/kitchen", act: [["wait", 2200], ["tap", ticket("")], ["wait", 1100], ["maybe", tab("cooking")], ["wait", 700], ["tap", ticket("ready")], ["wait", 900]] },
  { on: "guest", where: "Table 4 pays", say: "They pay by UPI, straight into your bank account. We never touch it.", first: "pay", go: "/o/{token}", act: [["wait", 2400], ["tap", "button::I have paid by UPI"], ["wait", 1300], ["on", "owner"], ["go", "/app/orders"], ["wait", 1500], ["maybe", tab("to pay")], ["wait", 800], ["tap", ticket("here")], ["wait", 1000]] },
  { on: "guest", where: "A few weeks later", at: "home", say: "Your own app keeps their stamps and treats. That's why they come back.", first: "regular", go: "/{slug}/app", act: [["wait", 2700], ["scroll", ".wallet"], ["wait", 1700]] },
  { on: "owner", where: "Closing time", say: "At closing time your day prints on one slip. Keep it, or send it to your partner.", go: "/app/today", act: [["wait", 2300], ["tap", ".day-slot"], ["wait", 2600], ["paper"], ["wait", 3600]] },
];
/** Where they start, by what matters most to them. */
export const first: Record<Want, string[]> = { guests: ["back", "offers", "gifts"], speed: ["order", "kitchen", "counter"], fees: ["savings", "delivery", "pay"] };
/** What comes next when nothing else follows by itself. */
export const main = ["mine", "site", "order", "kitchen", "pay", "back", "offers", "gifts", "delivery", "stock", "office", "day", "money", "outlets", "counter", "savings"];
/** Whose screen it is, in words. */
export const devices: Record<Device, string> = { guest: "Your guest's phone", kitchen: "Your kitchen", owner: "Your phone" };

export const intro = {
  cafe: "And your cafe? Watch the sign while you type its name.",
  colour: "Look at that! Now pick your colour.",
  kind: "And what do you serve? Show me a photo of your menu, or pick one of these.",
  opening: "Let me open it for you. The orders are made up, the rest is real.",
  today: { say: "That was one order, start to finish. What do you bill with today?", picks: [{ label: "A POS", say: "Then this will feel familiar. What matters most to you?" }, { label: "Pen and paper", say: "Then this will save you some evenings. What matters most to you?" }, { label: "Not open yet", say: "Then you can start with it from day one. What matters most to you?" }] },
  wants: [{ id: "guests", label: "Guests who come back" }, { id: "speed", label: "Faster orders" }, { id: "fees", label: "Less commission" }] as { id: Want; label: string }[],
  linked: "I've set up your cafe on CafeOS{n}. Want to see it?",
  slow: "Nearly there. I'm laying the tables.",
  old: "This phone is too old to run the whole cafe, sorry. Tell us about yours, and a person will show you.",
};
/** Their own menu, from a photo. It is the app's own reader, and it works in the visitor's browser. */
export const own = {
  button: "Use a photo of my menu", wait: "Looking for the words", line: "Line", of: "of", stop: "Stop", again: "Try another photo",
  reading: "Let me read it. The photo stays here on your screen, it isn't sent anywhere.",
  done: "That's your menu, typed in. The orders are made up, the rest is real.",
  blurry: "I couldn't read that one. Try again from straight above, with more light.",
  never: "I can't read photos on this phone, sorry. Let's go on without it.",
};
/** The visitor's own numbers. Only sums with what they put in, and it says so. */
export const sums = {
  lots: "The long line is what the apps take in a month. The short one is us.", few: "Not much goes to the apps. Good for you!",
  title: "Goes to delivery apps every month", us: "CafeOS, from", keep: "If half of them ordered from you instead, you'd keep about", note: "It's an estimate, and your own rider still costs something.",
  start: { coffee: 270, chai: 90, food: 350 },
};
/** Ready answers. The rest go to a person on WhatsApp. */
export const asks: { q: string; a: string }[] = [
  { q: "What does it cost?", a: `From ${plans[0].price} rupees a month. Pay for the year, and ${FREE_MONTHS === 2 ? "two" : FREE_MONTHS} months are free.` },
  { q: "Who sets it up?", a: "We do it with you. Your menu, tables and QR codes, in your name and colours. Then we train your team." },
  { q: "Do my guests need an app?", a: "No. They scan and order. Your own app is there for the ones who want it." },
  ...guide.asks,
  { q: "Which printer do I need?", a: "Any printer your phone or computer can use, small bill printers too. Or send bills on WhatsApp and skip the paper." },
  { q: "Does it do GST?", a: "Yes, every bill shows it. And there's a file for your accountant." },
  { q: "Can it run more than one cafe?", a: "Yes. One login opens all of them, side by side. Each keeps its own menu, staff and money." },
  { q: "Who owns my guest list?", a: "You do. Your menu, orders and guest list are yours to download, whenever you like." },
];
export const outro = {
  starter: "That's your cafe on CafeOS{n}. From what you told me, Starter is enough.",
  growth: "That's your cafe on CafeOS{n}. You want guests to come back, so Growth fits.",
  pro: "That's your cafe on CafeOS{n}. Stock, offices and a second place come with Pro.",
  direct: "Good choice{n}. Here's what you get, and what it costs. There's nothing to pay now.",
  ask: "Want it for real? Message us on WhatsApp, or leave your number and a person calls you.",
  place: "Which city, and how many tables?", phone: "And your number? A real person calls, not me.", when: "When is a good time to call?",
  wa: "It's written for you. Just press send in WhatsApp.", failed: "That didn't send. Try again, or use WhatsApp.",
};

/** The menu of each kind of place. The photos are AI-made and live in the app's repo. Coffee is the sample cafe as it is; the others change its ten dishes. */
export type Kind = "coffee" | "chai" | "food";
type Dish = [name: string, about: string, price: number, photo: string, shelf: 1 | 2 | 3, star?: boolean];
export const kinds: Record<Kind, { label: string; stand: string[]; usual: [string, string]; menu?: { shelves: [string, string, string]; dishes: Dish[]; pass: { name: string; price: number }; news: [string, string]; event: [string, string, string]; photos: string[] } }> = {
  coffee: { label: "Coffee", stand: ["cappuccino", "cold", "banana", "filter", "toast"], usual: ["Filter coffee", "Bun maska"] },
  chai: { label: "Chai and snacks", stand: ["chai", "bun", "lemon", "filter", "toast"], usual: ["Masala chai", "Bun maska"], menu: { shelves: ["Chai", "Coffee", "Snacks"], pass: { name: "10 chais", price: 270 }, news: ["Bun maska, fresh at 4", "Out of the oven, into the butter. When they're gone, they're gone."], event: ["Learn to brew cutting chai", "One hour, one kettle, and all the ginger you can take.", "chai"], photos: ["cafe", "chai", "bun", "toast", "lemon"], dishes: [
    ["Masala chai", "Ginger, cardamom and a long boil", 30, "chai", 1, true], ["Kadak chai", "Extra strong, in a brass tumbler", 35, "filter", 1], ["Lemon tea", "Fresh lemon, ginger and honey", 40, "lemon", 1], ["Cold coffee", "Shaken with ice, a little cocoa on top", 90, "cold", 2, true], ["Cappuccino", "Thick foam, a double shot", 90, "cappuccino", 2],
    ["Iced black coffee", "Long, strong and cold", 70, "americano", 2], ["Bun maska", "Soft bun, a lot of butter", 50, "bun", 3, true], ["Chilli cheese toast", "Two slices, green chilli, too much cheese", 90, "toast", 3], ["Chicken sandwich", "Grilled, with herbs and a little pepper", 120, "sandwich", 3], ["Banana cake", "One loaf a day, still warm", 60, "banana", 3]] } },
  food: { label: "Food and meals", stand: ["burger", "pasta", "matcha", "sandwich", "lemon"], usual: ["Garden burger", "Ginger lemon tea"], menu: { shelves: ["Mains", "Bites", "Drinks"], pass: { name: "10 lunches", price: 2200 }, news: ["Fresh pasta on Fridays", "One big pot at seven. When it's gone, it's gone."], event: ["Learn to make pasta sauce", "One hour, one pan, and a lot of basil.", "pasta"], photos: ["cafe", "burger", "pasta", "sandwich", "matcha"], dishes: [
    ["Garden burger", "Crisp veg patty, cheese and a soft sesame bun", 240, "burger", 1, true], ["Tomato cream pasta", "Penne, basil and too much parmesan", 290, "pasta", 1, true], ["Chicken sandwich", "Grilled, with herbs and a little pepper", 220, "sandwich", 1], ["Chilli cheese toast", "Two slices, green chilli, too much cheese", 160, "toast", 2, true], ["Bun maska", "Soft bun, a lot of butter", 80, "bun", 2],
    ["Banana bread", "One loaf a day, still warm", 140, "banana", 2], ["Iced matcha", "Stone-ground matcha over cold milk", 230, "matcha", 3, true], ["Cold coffee", "Shaken with ice, a little cocoa on top", 160, "cold", 3], ["Vietnamese coffee", "Slow drip over sweet milk", 190, "viet", 3], ["Ginger lemon tea", "Fresh ginger, lemon and honey", 90, "lemon", 3]] } },
};
/** What the stage says when something would leave the demo. Shown, not spoken. */
export const outside = { wa: { title: "WhatsApp opens with this", text: "In your cafe it goes from your own number. Nothing is sent from here." }, upi: { title: "Their UPI app opens", text: "The amount is already filled in. This is a demo, so no money moves." }, tel: { title: "This calls them", text: "The demo doesn't make calls." }, map: { title: "Maps opens with the way", text: "In your cafe, this shows the road." }, file: { title: "This saves a file", text: "In your cafe it downloads to your phone or computer." }, print: { title: "This goes to your printer", text: "Any bill printer works. So does an ordinary one." }, other: { title: "This opens another page", text: "The demo stays here." } };
export const tourLines = (): string[] => [...parts.flatMap((p) => p.steps.map((x) => x.say)), ...story.map((x) => x.say), intro.cafe, intro.colour, intro.kind, intro.opening, own.reading, own.done, own.blurry, own.never, sums.lots, sums.few, intro.today.say, ...intro.today.picks.map((p) => p.say), intro.linked, intro.slow, intro.old, ...asks.map((x) => x.a), ...Object.values(outro)];
