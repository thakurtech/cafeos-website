import { FREE_MONTHS, guide, plans } from "./site.ts";

/** The guided demo: what Anna shows, in what order, and every word she says. The screens are the real app (see AGENTS.md, "The guided demo").
 * Every line in here has a recording. If you change one, record it again (npm test tells you which). Keep lines under about 95 letters, so they fit beside her on a phone. */
export type Device = "guest" | "kitchen" | "owner";
export type Want = "guests" | "speed" | "fees";
/** What she does when someone says "Show me". Things are named by CSS, by their words (`button::Start`), or one inside the other (`.card::31 >> .btn`). */
export type Act = ["tap" | "maybe" | "slide", string] | ["wait", number];
export type Step = {
  say: string; on: Device;
  /** Opens this page first. {slug}, {token} and {order} are filled in. */ go?: string;
  /** Something that has to be true before it starts. */ first?: "regular" | "home" | "packed" | "cook" | "pay";
  /** What she points at. */ point?: string; /** What she scrolls to. */ see?: string;
  /** Goes on by itself once this is true: something is on the screen, a page is open, the database says so, or a link was opened. */ done?: { has?: string; at?: string; sql?: string; leave?: true };
  /** Typed for them when it is empty, so nobody has to fill in a made-up guest. */ fill?: [string, string][]; /** Stays after it is done, so they can play with it. */ stay?: true; show?: Act[]; pick?: "colour" | "design"; next?: string;
};
export type Part = { id: string; side: "guest" | "home" | "more"; name: string; line: string; icon: string; plan: "starter" | "growth"; /** The part that naturally follows. */ then?: string; steps: Step[] };

const order: Act[] = [["tap", ".put"], ["maybe", "dialog[open] .btn::add,"], ["wait", 350], ["tap", ".bar.tray"], ["wait", 500], ["slide", ".slide.ask button"]];

export const parts: Part[] = [
  { id: "site", side: "guest", name: "Your website", line: "Your name, colour and design", icon: "phone", plan: "starter", steps: [
    { say: "This is your website, with your name on it. Pick your colour.", on: "guest", go: "/{slug}", pick: "colour" },
    { say: "Same menu, five designs. Try one that feels like your place.", on: "guest", pick: "design" },
    { say: "People can order right here, book a table, or find the way to you.", on: "guest" },
  ] },
  { id: "order", side: "guest", name: "A guest orders", line: "From the table, on their phone", icon: "cup", plan: "starter", then: "kitchen", steps: [
    { say: "Now you're a guest at table four. You scanned the code. Tap the plus on something nice.", on: "guest", go: "/q/Table004", point: ".put", done: { has: ".bar.tray" }, show: [["tap", ".put"], ["maybe", "dialog[open] .btn::add,"]] },
    { say: "Good taste. Now open your order.", on: "guest", point: ".bar.tray", done: { has: "dialog[open] .slide.ask" }, show: [["tap", ".bar.tray"]] },
    { say: "Slide it across. No app to install, no waiter to find.", on: "guest", point: ".slide.ask", done: { at: "/o/" }, show: [["slide", ".slide.ask button"]] },
  ] },
  { id: "kitchen", side: "home", name: "Your kitchen", line: "Every order on one screen", icon: "chef", plan: "starter", then: "pay", steps: [
    { say: "And there it is, in your kitchen. Nobody ran, nobody shouted. Tap Start.", on: "kitchen", first: "cook", go: "/app/kitchen", point: ".ticket-card::{order} >> .btn", done: { sql: "status in ('making','ready','done')" }, show: [["tap", ".ticket-card::{order} >> .btn"]] },
    { say: "The guest can see it's being made. When the food is up, tap Ready.", on: "kitchen", point: ".ticket-card::{order} >> .btn", done: { sql: "status in ('ready','done')" }, show: [["tap", ".ticket-card::{order} >> .btn"]] },
    { say: "Their phone says it's ready. Nobody has to ask at the counter.", on: "guest", go: "/o/{token}" },
  ] },
  { id: "pay", side: "home", name: "Getting paid", line: "UPI straight to your bank", icon: "coins", plan: "starter", steps: [
    { say: "They pay from the table, by UPI, straight into your bank account. We never touch it.", on: "guest", first: "pay", go: "/o/{token}", point: "button::I have paid by UPI", done: { sql: "pay_status in ('claimed','paid')" }, show: [["tap", "button::I have paid by UPI"]] },
    { say: "You see who paid. When the money is in your account, one tap.", on: "owner", go: "/app/orders", point: ".order-card::{order} >> button::Money received", done: { sql: "pay_status = 'paid'" }, show: [["tap", ".order-card::{order} >> button::Money received"]] },
    { say: "Paid. And look, a little something on their phone. Go on, scratch it.", on: "guest", go: "/o/{token}", point: ".scratch-box", done: { has: ".scratch-box.open" }, stay: true, show: [["tap", "button::Show me without scratching"]] },
  ] },
  { id: "back", side: "guest", name: "Guests come back", line: "Your own app, stamps and treats", icon: "star", plan: "growth", then: "offers", steps: [
    { say: "Let's skip a few weeks. This guest is a regular now, and your app is on their phone.", on: "guest", first: "regular", go: "/{slug}/app" },
    { say: "Stamps, treats and the usual, all waiting. One more visit and the card is full.", on: "guest", see: ".wallet" },
    { say: "Can't decide? They swipe through your menu until something looks right. Try it.", on: "guest", go: "/{slug}/order", point: "button::Help me choose", done: { has: "dialog[open]" }, stay: true, show: [["tap", "button::Help me choose"]] },
  ] },
  { id: "offers", side: "home", name: "WhatsApp offers", line: "Bring back who went quiet", icon: "bag", plan: "growth", steps: [
    { say: "Some regulars have gone quiet. Pick who, and the message is already written.", on: "owner", go: "/app/customers/offers", point: "button::Start with", done: { has: ".offer-go .btn" }, show: [["tap", "button::Start with"]] },
    { say: "It goes from your own WhatsApp, one guest at a time. Open one and see.", on: "owner", point: ".offer-go .btn", done: { leave: true }, stay: true, show: [["tap", ".offer-go .btn"]] },
  ] },
  { id: "gifts", side: "guest", name: "Gift cards and passes", line: "Paid today, visited later", icon: "gift", plan: "growth", steps: [
    { say: "Someone's birthday? A friend buys a gift card here, and you are paid today.", on: "guest", go: "/{slug}/app/gift" },
    { say: "Or a pass for ten visits. You get the money now, and they come back ten times.", on: "guest", go: "/{slug}/app/passes" },
  ] },
  { id: "delivery", side: "guest", name: "Home delivery", line: "Your riders, no commission", icon: "scooter", plan: "starter", steps: [
    { say: "Some days they stay home. They order here, and your own rider takes it.", on: "guest", first: "home", go: "/{slug}/order", point: ".put", done: { at: "/o/" }, fill: [["dialog[open] input[name=name]", "Riya"], ["dialog[open] input[name=phone]", "0000000077"]], show: order },
    { say: "It's packed, and the address is on it. Send it out.", on: "owner", first: "packed", go: "/app/orders", point: ".order-card::{order} >> button::Send it out", done: { sql: "out_at is not null" }, show: [["tap", ".order-card::{order} >> button::Send it out"], ["wait", 450], ["tap", "dialog[open] .riders button"]] },
    { say: "The guest sees it leave. No commission to anyone, only your own delivery charge.", on: "guest", go: "/{slug}/o/{token}" },
  ] },
  { id: "day", side: "home", name: "Your home screen", line: "Today's sales, and what needs you", icon: "home", plan: "starter", then: "money", steps: [
    { say: "This is your home screen. What you took today, and only the things that need you.", on: "owner", go: "/app/today" },
    { say: "At closing time, print your day. This is my favourite button.", on: "owner", point: ".day-slot", done: { has: "dialog[open]" }, show: [["tap", ".day-slot"]] },
    { say: "Keep it, or send it to your partner. You can hide the money with one tap.", on: "owner" },
  ] },
  { id: "money", side: "home", name: "What you keep", line: "After rent, wages and milk", icon: "coins", plan: "starter", steps: [{ say: "Rent, wages and milk go in once. Then this tells you what you really keep.", on: "owner", go: "/app/money" }] },
  { id: "counter", side: "home", name: "The counter", line: "Bills, even without internet", icon: "receipt", plan: "starter", steps: [{ say: "Walk-ins? Bill them here. It keeps working when the internet doesn't.", on: "owner", go: "/app" }] },

  { id: "menu", side: "more", name: "Menu and prices", line: "", icon: "menu", plan: "starter", steps: [{ say: "Your menu. Change a price here, and every table sees it at once.", on: "owner", go: "/app/menu" }] },
  { id: "tables", side: "more", name: "Tables and QR codes", line: "", icon: "table", plan: "starter", steps: [{ say: "Your tables right now. Who's sitting, who's eating, and who hasn't paid.", on: "owner", go: "/app/tables" }] },
  { id: "guests", side: "more", name: "Guest list", line: "", icon: "guests", plan: "starter", steps: [{ say: "Everyone who left a number. What they like, and who hasn't been in for a while.", on: "owner", go: "/app/customers" }] },
  { id: "sales", side: "more", name: "Sales and busy hours", line: "", icon: "sales", plan: "starter", steps: [{ say: "Best sellers and busy hours, and a file for your accountant.", on: "owner", go: "/app/sales" }] },
  { id: "bookings", side: "more", name: "Table bookings", line: "", icon: "table", plan: "starter", steps: [{ say: "Guests ask for a table on your website. You say yes or no here.", on: "owner", go: "/app/bookings" }] },
  { id: "khata", side: "more", name: "Khata", line: "", icon: "khata", plan: "starter", steps: [{ say: "The notebook by the till, without the notebook. Regulars pay when they settle up.", on: "owner", go: "/app/khata" }] },
  { id: "close", side: "more", name: "Closing the day", line: "", icon: "moon", plan: "starter", steps: [{ say: "Count the cash at night. It tells you if something is missing.", on: "owner", go: "/app/close" }] },
  { id: "members", side: "more", name: "Members and birthdays", line: "", icon: "crown", plan: "growth", steps: [{ say: "Your regulars by name, with their birthdays. So the free cake is never late.", on: "owner", go: "/app/members" }] },
  { id: "rewards", side: "more", name: "Rewards", line: "", icon: "star", plan: "growth", steps: [{ say: "You decide what is free, and how often. It stops at your limit.", on: "owner", go: "/app/rewards" }] },
  { id: "passport", side: "more", name: "Tasting passport", line: "", icon: "ticket", plan: "growth", steps: [{ say: "A tasting passport. New dishes earn a treat, so they try more than the usual.", on: "guest", first: "regular", go: "/{slug}/app/passport" }] },
  { id: "events", side: "more", name: "Events", line: "", icon: "events", plan: "growth", steps: [{ say: "Open mic night? Sell the seats here, and check people in at the door.", on: "guest", go: "/{slug}/app/events" }] },
  { id: "settings", side: "more", name: "Staff, printer and GST", line: "", icon: "gear", plan: "starter", steps: [{ say: "Staff, printer, tax and opening hours. Set it once, then forget it.", on: "owner", go: "/app/settings" }] },
];
/** What goes on top of the list, by what matters most to them. */
export const first: Record<Want, string[]> = { guests: ["back", "offers", "gifts"], speed: ["order", "kitchen", "counter"], fees: ["delivery", "order", "pay"] };
export const sides: Record<Part["side"], string> = { guest: "Your guest's side", home: "Your home screen", more: "The details" };
export const devices: Record<Device, string> = { guest: "Guest", kitchen: "Kitchen", owner: "You" };

export const intro = {
  cafe: "And your cafe? Watch the sign while you type its name.",
  colour: "Look at that! Now pick your colour.",
  kind: "What kind of place is it?",
  opening: "Let me open it for you. The orders are made up, the rest is real.",
  today: { say: "What do you bill with now?", picks: [{ label: "A POS", say: "Then this will feel familiar. What matters most to you?" }, { label: "Pen and paper", say: "Paper never crashes, I'll give it that. What matters most to you?" }, { label: "Not open yet", say: "How exciting. A clean start! What matters most to you?" }] },
  wants: [{ id: "guests", label: "Guests who come back" }, { id: "speed", label: "Faster orders" }, { id: "fees", label: "Less commission" }] as { id: Want; label: string }[],
  linked: "I've set up your cafe on CafeOS{n}. Want to see it?",
  slow: "Nearly there. I'm laying the tables.",
  old: "This phone is too old to run the whole cafe, sorry. Tell us about yours, and a person will show you.",
};
/** The busy evening, one line for each scene of it (lib/mini). The orders in it are the sample cafe's own. */
export const night: { act: "open" | "order" | "serve" | "ride" | "rush" | "party" | "close"; say: string }[] = [
  { act: "open", say: "Let me open it for you. The orders are made up, the rest is real." },
  { act: "order", say: "A couple takes table four, scans the code and orders. No app, no waiting for a waiter." },
  { act: "serve", say: "The slip is in your kitchen before they've put the phone down. See it fly?" },
  { act: "ride", say: "Someone's staying in tonight. They order from you, and your own rider takes it." },
  { act: "rush", say: "And now everyone comes at once. Watch the kitchen, and watch the money." },
  { act: "party", say: "A birthday on the roof! You knew, because your guest list keeps the date." },
  { act: "close", say: "That's your evening so far, and every bill is counted. Now look closer." },
];
/** The small cafe is the map of the demo: every part has a place in it. The safe holds the visitor's own numbers. */
export const places: { id: "sign" | "scooter" | "table" | "kitchen" | "till" | "menu" | "regulars" | "desk" | "safe" | "door" | "roof"; name: string; icon: string; parts: string[]; say?: string }[] = [
  { id: "sign", name: "Website", icon: "phone", parts: ["site"] },
  { id: "table", name: "Table 4", icon: "cup", parts: ["order", "tables"], say: "Table four. Order something yourself, or look at all your tables." },
  { id: "kitchen", name: "Kitchen", icon: "chef", parts: ["kitchen"] },
  { id: "till", name: "Till", icon: "receipt", parts: ["pay", "counter", "khata", "close"], say: "The till. Everything about bills and money happens here." },
  { id: "menu", name: "Menu", icon: "menu", parts: ["menu", "passport"], say: "Your menu board. New prices, or a reason to try something new?" },
  { id: "regulars", name: "Regulars", icon: "star", parts: ["back", "offers", "gifts", "rewards"], say: "Your regulars. This is how they keep coming back." },
  { id: "desk", name: "Your desk", icon: "home", parts: ["day", "money", "sales", "guests", "settings"], say: "Your desk. Sit down, and see how it's really going." },
  { id: "safe", name: "Savings", icon: "coins", parts: [], say: "Let's do your own numbers. Slide these until they look like a normal day." },
  { id: "roof", name: "Roof", icon: "events", parts: ["events", "members"], say: "Up on the roof it's birthdays and open mic nights." },
  { id: "scooter", name: "Delivery", icon: "scooter", parts: ["delivery"] },
  { id: "door", name: "Bookings", icon: "table", parts: ["bookings"] },
];
/** What she says when someone taps the people in it. */
export const toys: Record<"cat" | "guest" | "anna" | "owner" | "cook" | "singer" | "rider", string> = {
  cat: "That's Biscuit. He doesn't work here, he just thinks he does.", guest: "A regular. Your app remembers the usual, so you don't have to.", anna: "Yes, that's me. I asked to be taller.", owner: "That's you, checking how tonight is going. Rather well, I'd say.",
  cook: "Don't distract the kitchen. They're on a roll.", singer: "Open mic night. She knows three songs, and they're all good.", rider: "Careful, that's somebody's dinner.",
};
/** The visitor's own numbers. Only sums with what they put in, and it says so. */
export const sums = {
  lots: "That stack is what the apps take in a month. The little one is us.", few: "Not much goes to the apps. Good for you!",
  title: "to the apps every month", keep: "If half ordered from you instead", us: "CafeOS starts at", note: "Your numbers, our maths. It's an estimate, and your own rider still costs something.", coin: "One coin is ₹1,000",
  start: { coffee: 270, chai: 90, food: 350 },
};
export const list = { first: "It's all yours. Tap any place and I'll show you how it works. What you asked for is glowing.", again: "What shall we look at next?", many: "You've seen the best bits. Look around some more, or get it for your cafe." };
/** Ready answers. The rest go to a person on WhatsApp. */
export const asks: { q: string; a: string }[] = [
  { q: "What does it cost?", a: `From ${plans[0].price} rupees a month. Pay for the year, and ${FREE_MONTHS === 2 ? "two" : FREE_MONTHS} months are free.` },
  { q: "Who sets it up?", a: "We do it with you. Your menu, tables and QR codes, in your name and colours. Then we train your team." },
  { q: "Do my guests need an app?", a: "No. They scan and order. Your own app is there for the ones who want it." },
  ...guide.asks,
  { q: "Which printer do I need?", a: "Any printer your phone or computer can use, small bill printers too. Or send bills on WhatsApp and skip the paper." },
  { q: "Does it do GST?", a: "Yes, every bill shows it. And there's a file for your accountant." },
  { q: "Who owns my guest list?", a: "You do. Your menu, orders and guest list are yours to download, whenever you like." },
];
export const outro = {
  starter: "And that's your cafe{n}! From what you told me, Starter is enough. I won't oversell you.",
  growth: "And that's your cafe{n}! You want people to come back, so Growth is the one that fits.",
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
export const tourLines = (): string[] => [...parts.flatMap((p) => p.steps.map((x) => x.say)), intro.cafe, intro.colour, intro.kind, intro.opening, ...night.map((x) => x.say), ...places.flatMap((x) => (x.say ? [x.say] : [])), ...Object.values(toys), sums.lots, sums.few, intro.today.say, ...intro.today.picks.map((p) => p.say), intro.linked, intro.slow, intro.old, ...Object.values(list), ...asks.map((x) => x.a), ...Object.values(outro)];
