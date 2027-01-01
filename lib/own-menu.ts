/** A visitor's own menu, read from a photo, made ready for the sample cafe: a picture for each dish, and which of them carry the two months of old orders. */
export type Own = { section: string; name: string; about: string; price: number; sizes: { name: string; price: number }[]; veg: boolean };
export type Placed = Own & { /** 1 to 10: takes over the old orders of that dish in the sample. 0: new. */ slot: number; shelf: number; pic: string };

/** A dish as the app's reader gives it. `look` says what it isn't sure of. */
export type Found = { section: string; name: string; about: string; price: number | null; sizes: { name: string; price: number }[]; look: string };
/** What the demo uses of the app's reader (public/demo/read/reader.js). */
export type Reader = {
  warmReader(): Promise<boolean>; stopReading(): void; isMeat(t: string): boolean; menuFrom(lines: unknown[], w: number, h: number): { dishes: Found[] };
  readPage(file: Blob, on: { start(p: { url: string; width: number; height: number; all: number }): void; line(l: Mark & { text: string }, done: number): void }): Promise<{ url: string; width: number; height: number; lines: unknown[] }>;
};
export type Mark = { x: number; y: number; w: number; h: number; t: number };
/** In the app someone checks what the reader wasn't sure of. Nobody does that here, so those dishes stay out, as long as enough are left. */
export function usable(found: Found[], isMeat: (t: string) => boolean): Own[] {
  const cost = (d: Found) => d.sizes[0]?.price ?? d.price ?? 0, all = found.filter((d, i) => d.name.trim() && cost(d) > 0 && cost(d) < 20000 && found.findIndex((x) => x.name.toLowerCase() === d.name.toLowerCase() && x.section === d.section) === i), sure = all.filter((d) => !d.look);
  return (sure.length >= Math.min(8, all.length * 0.6) ? sure : all).map((d) => ({ section: d.section || "Menu", name: d.name, about: d.about, price: cost(d), sizes: d.sizes, veg: !isMeat(d.name) }));
}

/** Our pictures, and the words they fit. The first match wins, so the narrow ones come first. Files: public/demo/cut/. */
const shake = /shake|smoothie|frapp[eé]|thick ?(?:cold|coffee)?\b.*shake/, cool = /mojito|cooler|mocktail|lemonade|soda|iced? tea|shikanji|crush|punch|nimbu|fresh lime|jal ?jeera|kala khatta|lagoon|margarita\b(?! pizza)|juice/;
const shakes: [string, RegExp][] = [["cold", /coffee|mocha|espresso|hazelnut|caramel|latte|irish/], ["oreo", /oreo|cookie|kit ?kat|crunch/], ["mango", /mango|papaya|orange|alphonso/], ["strawberry", /strawberry|berry|rose|litchi|lychee|falooda|guava/], ["choco", /choc|nutella|brownie|ferrero|fudge|belgian/], ["bananashake", /./]];
const coolers: [string, RegExp][] = [["blue", /blue/], ["watermelon", /watermelon|strawberry|pomegranate|kokum|grape|cranberry|berry|litchi|lychee|khatta|guava|rose/], ["mojito", /mojito|mint|apple|khus|kiwi/], ["icedtea", /iced? tea|peach|cola|coke/], ["mango", /mango/], ["lemonade", /./]];
const dishes: [string, RegExp][] = [
  ["cold", /\bcold coffee\b/],
  ["friedmomos", /(?:fried|kurkure|tandoori|crispy|afghani|chilli).*mo+mo|mo+mo.*(?:fried|kurkure|tandoori|crispy)/], ["momos", /mo+mo|dim ?sum|dumpling/], ["garlicbread", /garlic bread|bruschetta|garlic toast/], ["pizza", /pizza|margh?eri?ta|farm ?house|pepperoni|veggie delight|veg(?:gie)? (?:supreme|paradise|extravaganza)|peppy paneer/],
  ["burger", /burger|zinger|slider/], ["vadapav", /vada ?pav|dabeli|pav bhaji/], ["rolls", /spring roll|cigar/], ["wrap", /wrap|\broll|kathi|frankie|shawarma|quesadilla|burrito|taco/], ["sandwich", /sandwich|panini|\bsub\b|club/], ["nachos", /nacho/], ["fries", /fries|wedges|nuggets|onion rings|cheese (?:balls|corn)|poppers|finger|honey chilli|smil(?:ey|ies)|hash brown/],
  ["pasta", /pasta|penne|spag|macaroni|lasagn|alfredo|arrab|mac (?:and|&) cheese/], ["noodles", /noodle|maggi|chow ?mein|hakka|ramen/], ["biryani", /bir+i?y?ani/], ["friedrice", /rice|pulao/], ["chole", /chole|bhatur|chana|puri|poori/], ["curry", /masala(?: curry)?$|makhani|kadh?ai|curry|gravy|korma|butter chicken|rajma|\bdal\b|palak|shahi|kofta|manchurian|handi|lababdar/], ["paneer", /tikka|kebab|kabab|chaap|tandoori|seekh|chilli paneer/],
  ["dosa", /dosa|uttapam/], ["idli", /idli|upma|\bvada\b/], ["samosa", /samosa|kachori|pakod|pakora|bhaji|cutlet|tikki|chaat/], ["omelette", /omelet|\begg|bhurji/], ["paratha", /paratha|kulcha|\bnaan\b|roti\b/], ["paneer", /paneer/], ["soup", /soup/], ["salad", /salad/],
  ["cheesecake", /cheese ?cake|pastry|red velvet|tiramisu|\bpie\b|mousse/], ["brownie", /brownie|lava/], ["waffle", /waffle/], ["pancakes", /pancake|crepe/], ["icecream", /ice ?cream|sundae|gelato|kulfi|scoop/], ["gulab", /gulab|jamun|rasgulla|rasmalai|halwa|jalebi/], ["cookies", /cookie|biscuit|khari|rusk/], ["muffin", /muffin|cup ?cake/], ["croissant", /croissant|puff|patty|patties|danish/], ["banana", /banana|cake|loaf/], ["toast", /toast/], ["bun", /\bbun\b|maska|bread/],
  ["hotchocolate", /hot choc|cocoa|bournvita|horlicks|hot milk/], ["matcha", /matcha/], ["lassi", /\blassi\b|butter ?milk|chaas|thandai|badam|kesar/], ["viet", /vietnam/], ["americano", /(?:iced?|cold).*americano|cold brew|tonic|iced? black/], ["cold", /cold coffee|iced? (?:latte|mocha|coffee|cappuccino)|cold mocha/], ["filter", /filter|south indian|kaapi|kadak/], ["espresso", /espresso|ristretto|macchiato|cortado|americano|black coffee/], ["cappuccino", /cap+uc+ino|latte|flat white|mocha|coffee|affogato/],
  ["lemon", /(?:lemon|green|ginger|herbal|tulsi|chamomile|black) tea|kahwa/], ["chai", /\bchai\b|\btea\b/],
];
const find = (list: [string, RegExp][], t: string) => list.find(([, r]) => r.test(t))?.[0] ?? "";
/** "" when none of our pictures fits: the app then shows the dish's name on a card. */
export function pictureOf(name: string, section = ""): string {
  const n = name.toLowerCase(), s = section.toLowerCase(), hot = /\bhot\b/.test(n);
  if (!hot && shake.test(n)) return find(shakes, n); if (!hot && cool.test(n)) return find(coolers, n);
  const own = find(dishes, n); if (own) return own; if (shake.test(s)) return find(shakes, n); if (cool.test(s)) return find(coolers, n); return find(dishes, s);
}

/** The three best sellers of the sample are numbers 1, 2 and 8, so those need a picture most. */
const ORDER = [1, 2, 8, 9, 6, 7, 4, 5, 10, 3];
/** Gives ten dishes the old orders, spread over the sections. The sections stay in the order of their paper menu, but one without any picture never comes first, because that is what a guest sees first. */
export function arrange(list: Own[]): { shelves: string[]; dishes: Placed[] } {
  const all = list.slice(0, 120).map((d) => ({ ...d, slot: 0, shelf: 0, pic: pictureOf(d.name, d.section) })), names = [...new Set(all.map((d) => d.section))], of = (s: string) => all.filter((d) => d.section === s), seen = (s: string) => new Set(of(s).map((d) => d.pic).filter(Boolean)).size;
  const good = names.find((s) => seen(s) > 0) ?? names[0], shelves = [good, ...names.filter((s) => s !== good)]; all.forEach((d) => { d.shelf = shelves.indexOf(d.section) + 1; });
  // Different pictures next to each other look better than four of the same.
  const line = shelves.map((s) => { const used = new Set<string>(), l = of(s); return [...l.filter((d) => d.pic && !used.has(d.pic) && used.add(d.pic)), ...l].filter((d, i, a) => a.indexOf(d) === i); }), pick: Placed[] = [];
  for (const d of (line[0] ?? []).splice(0, 2)) pick.push(d); for (let k = 0; pick.length < Math.min(10, all.length); k++) { const l = line[(k + 1) % line.length]; if (l.length) pick.push(l.shift()!); }
  pick.forEach((d, i) => { d.slot = ORDER[i]; }); return { shelves, dishes: [...all].sort((a, b) => a.shelf - b.shelf || (a.slot ? 0 : 1) - (b.slot ? 0 : 1) || (a.pic ? 0 : 1) - (b.pic ? 0 : 1)) };
}
/** What kind of place this looks like, for the parts that are not on the menu: the event, the news and the photos. */
export const kindFrom = (list: Own[]): "coffee" | "chai" | "food" => { const n = (r: RegExp) => list.filter((d) => r.test(`${d.name} ${d.section}`.toLowerCase())).length, chai = n(/chai|\btea\b|samosa|vada pav|maska/), coffee = n(/coffee|latte|cappuccino|espresso|mocha|americano/); return chai > coffee && chai > list.length * 0.25 ? "chai" : coffee >= list.length * 0.15 ? "coffee" : "food"; };
