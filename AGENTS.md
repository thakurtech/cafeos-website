# CafeOS website: guide for AI agents and developers

Marketing site for CafeOS. Next.js App Router, TypeScript, plain CSS. No database and no required environment variables.
The product itself is a separate repo: `thakurtech/cafe-os`.

## Where things are

| Change | File |
|---|---|
| Prices, features, answers, phone number | `content/site.ts` |
| Privacy, terms and refunds pages | `content/legal.ts` |
| Money maths, WhatsApp and payment links | `lib/logic.ts` |
| Page order | `app/page.tsx` |
| One order on its way through a real cafe: table, kitchen, money, the guest's home, closing time | `Order` in `components/scenes.tsx`; the dishes on the table are `Table` in the same file. Words in `stops` and `dishes` in `content/site.ts`. Look in `app/home.css` (`ta-` table, `ki-` kitchen, `to-` money, `ho-` home, `ni-` night) |
| Bright by day, lamp-lit from six in the evening | `components/light.tsx` (also the lamp in the header), colours and photos at the top of `app/globals.css` |
| Photos of the cafe | `public/room/`: every place by day (`-day`) and in the evening (`-eve`), with a `-wide` one for computers. The same photos as in the app's `public/room/`. `menu-day` and `menu-eve` are pictures of the real guest menu and `slip.webp` is the day as the app prints it: if those change in the app, take them again |
| Everything CafeOS does, printed like a menu | `card` in `content/site.ts`, `components/menu-card.tsx` |
| The cafe's own website in five designs, on one phone | `components/sites.tsx`, words in `sites` in `content/site.ts`. `public/sites/` holds films of the real page in the app, one per design. If a design changes in the app, film it again |
| Guest demo opened by the QR code | `app/table/`, `components/guest-table.tsx`, with `Table` from `components/scenes.tsx` |
| Comparison with a usual POS | `compare` and `verdict` in `content/site.ts`, the table in `app/page.tsx`. Keep one honest line ("Not yet"). Since Jan 2027 it is orders from delivery apps, which don't come in by themselves |
| Sound: off until the visitor turns it on | `lib/sound.ts` (effects made on the spot, music, voice). `fx()` is called where things happen. `public/voice/` has one recording for each line in `spoken()` in `content/site.ts`, made with the open Kokoro voice `af_heart`; when a line changes, record it again under the name `voiceFile()` gives, or the test fails. `music.mp3` is an 8-second loop of our own film music |
| Anna, the virtual guide | On the homepage she has a bar of her own at the bottom: `components/anna-bar.tsx`, with one line for each place (`lines` in `content/site.ts`, under 66 letters; a place is anything with `data-say`). At the end she stands behind the counter under a sign without a name: `components/end.tsx`. Her drawing is `components/figure.tsx`: three still bodies and a head in `public/guide/anna-*.svg` (traced from AI-made pictures the owner supplied), with eyes, brows and mouth drawn and moved by `lib/anna.ts`, which blinks her, points her eyes at the last touch and opens her mouth with `level()` from the voice. Owner's rules: she must not cover anything, she never stops in the middle of a sentence (a new line waits, `speak()`), her words light up as she says them, and she stands still, because sliding or tilting looked like a paper cut-out. A tap on her turns her voice on. She says she is virtual and never claims to be a person. No AI |
| Plans, as printed bills | `components/plans.tsx`, `plans` in `content/site.ts` |
| Founder section | `founder` in `content/site.ts`, layout in `app/page.tsx` |
| The guided demo at `/start`: Anna shows the visitor's own cafe working | Words, parts, the menu, what she points at, kinds of place: `content/tour.ts`. The conversation and buttons: `components/tour.tsx`. The screens, her sign, Ask Anna, the savings page, the price slip: `components/tour-stage.tsx`. The sample cafe behind it: `lib/tour.ts`. Look: `app/start/tour.css`, photos in `public/start/`. See "The guided demo" below |
| The visitor's own menu, from a photo | The photo on the table: `MenuShot` in `components/tour-stage.tsx`. What happens with it: `photo` and `serve` in `components/tour.tsx`. Which picture a dish gets, and which ten dishes take over the old bills: `lib/own-menu.ts`. Into the sample cafe: `own` in `lib/tour.ts`. The reader: `public/demo/read/`, built from the app. Our sample menu: `public/start/menu.webp` |
| A demo link with a cafe's name on it, for the team | `/start/link` (not listed anywhere), `components/link-maker.tsx`, `makeLink` and `readLink` in `lib/tour.ts` |
| The short form, now on the contact page only (questions in `content/site.ts`) | `components/sign-up.tsx`, fields in `public/__forms.html` |
| Google button in the sign up | `components/google-fill.tsx` |
| The film, playing inside the page | `components/film.tsx`, words in `film` in `content/site.ts`. The owner asked for it embedded: never open it in a window or full screen. Call it "See it in action", never an ad. `public/video/cafe.mp4` is the film (30 seconds, tall, with Anna's voice), `cafe-loop.mp4` the silent part that runs until someone taps, `cafe.vtt` the captions. It is the real app, filmed frame by frame in the demo's sample cafe: `scripts/film/` in the app's repo makes it. When the app looks different, film it again. `ad.mp4` and `cafeos.mp4` are older films, kept because their links were shared |
| The founder's photo (a real person: do not alter the face) | `public/photos/founder.webp` |
| The picture people see when the link is shared | `app/opengraph-image.jpg`, its words in `app/opengraph-image.alt.txt` |
| Colours, letters, buttons, paper, the plain pages | `app/globals.css`. The homepage's own look: `app/home.css`. Letters: `app/type/anek.woff2` (Anek Latin, free to use, `OFL.txt`) |
| Tests | `tests/logic.test.ts` |

## Commands

- `npm install`, then `npm run dev`
- `npm run check` runs types, tests and the build. It must pass before every push.

## Rules

1. Keep the comparison fair: no competitor names, no claims you have not checked. Do not invent customers, reviews, ratings, revenue or usage numbers.
2. Mark a plan item `ready` only if it works end to end in the product, including saving to the backend. Otherwise it is `building`.
2a. The only price we may cross out is twelve real monthly payments (`deal`). Never invent an "original" price, a countdown or a "few left". Always show the yearly total next to the monthly figure. Free months: `FREE_MONTHS` in `content/site.ts`.
3. A plan takes online payment only when every item in it is `ready` (`planAction`). Until then the button books a setup. `promises` must match `content/legal.ts`. Keep the note under the plans and the "Is everything ready today?" answer true.
4. This repo may be public. Never commit keys or passwords. Anything named `NEXT_PUBLIC_` is visible to visitors.
5. The form and "Call me" in the demo are stored by Netlify Forms. A new field must be added in `public/__forms.html`, `components/sign-up.tsx` or `components/tour.tsx`, and the privacy text in `content/legal.ts`. If sending fails, keep what the visitor typed and offer WhatsApp.
6. Put copy in `content/site.ts`, not in components, when it describes the product.
7. On the homepage, do not ask visitors to type their cafe name to personalise the page. It was tried and removed. The guided demo at `/start` is the place for it, because the owner chose it (Dec 2026) and there the name is on everything. A `/table#Cafe%20Name` link can carry a name for sales visits; it never reaches a server.
8. Demos must say they are demos wherever they could look like real payment.
9. Keep it usable on a 360px phone, by keyboard and with reduced motion.

## The guided demo

The screens at `/start` are the real app, not pictures or copies of it. `public/demo/` is built from the app's repo and must never be edited here: in `thakurtech/cafeos-app`, run `npm install` and `node build.mjs <this repo>/public/demo` inside `demo/`. Build it again after a change in the app that visitors should see, then run through the demo.

- A real Postgres (PGlite) runs in the visitor's browser with one made-up cafe and two months of orders. Two frames share it: the guest's phone, and one screen that is the kitchen's or the owner's. Nothing they do leaves the browser. The program for it (about 5 MB) comes from jsDelivr, checked against a fingerprint, with our own copy in `public/demo/pg/` as a backup.
- There is one menu, five words at the bottom, always in the same place: Orders, Kitchen, Payments, Guests, Money (`chapters` in `content/tour.ts`). What there is to see under a word is the row of plain words at the top. Every part is in exactly one of them, and the test checks that. Price stays in the same corner on every step.
- One order plays by itself first (`story`), from the table to the owner's day, one scene for each word in the menu, so people learn the menu by watching. It uses the real screens and can be skipped.
- When Anna asks something she is large, with large words, and the answers are things on the counter: dishes with paper tags, paper slips, pots of paint (`lay`). When she shows something she is small, between the screen and the menu, and never covers a screen. `smooth()` moves her between the two.
- It happens in a real cafe in the evening (the owner chose this from three pictures, Dec 2026), so the app in it has its lamps on too (`data-night` in the app's `demo/index.html`). The app's own bar is hidden there, because the demo has five words of its own (`--foot: 0rem`). Anna asks her questions in the room, under a hanging sign with the visitor's name in their colour. The app is on a phone or tablet in the place where it is used: the table, the kitchen, the counter, the guest's home, an office (`SPOTS` in `components/tour-stage.tsx`, `at` and `who` of a part). Each place is seen whole for a moment, then the camera moves in until the screen can be used.
- What is written is on paper: the savings, Ask Anna, the price as a printed bill. The order that plays ends with the day printed by the app itself and laid next to the cup (`Printed`); it is a copy of the app's own drawing, so it is always right.
- The photos are ours, made with AI: no people, no readable words, no logos. Each place has a tall photo for phones, a `-wide` one for computers and a tiny `-soft` one for the blur when the camera is close. Keep them under 80 KB. A new place needs all three, and the test checks that.
- Only photos, paper and the cafe's colour: no glossy icons, no pills, no cards floating in the room. Only `translate`, `scale` and `opacity` move. Class names here start with `tr-`; short ones like `story`, `big`, `away` and `foot` already mean something in `app/globals.css`.
- The owner turned down a small 3D cafe with rooms to tap (Dec 2026). He likes Anna. Keep her, and don't bring the 3D cafe back.
- What it says must stay true. The savings are only the visitor's own numbers, called an estimate.
- The clock in the demo is always twenty to nine in the evening in India, and the sample moves to today by itself.
- The owner chose (Dec 2026): Anna asks for a name, the cafe's name, its colour and its kind; one order plays; she asks what they bill with now and what matters most, and starts there; she answers ready questions; at the end the plan that fits, then WhatsApp or a call. Buttons on the plans skip to the price (`/start?plan=growth&pay=yearly`).
- Anna has a place of her own and never covers a screen. Keep her lines under 96 letters, so they fit beside her on a 360px phone. A new line needs a recording: the test says which.
- **Their own menu (Jan 2027).** At "what do you serve?" a visitor can use a photo of their menu, also later under Orders, and in a linked or quiet demo. The app's own reader reads it in the browser, each line is marked when it really has been read, and then everything in the demo is theirs: the guest's phone, the kitchen, the bills, two months of sales and the printed day. The photo never leaves the browser; only how many dishes there were goes into the message at the end. Keep both true.
  - Dishes the reader wasn't sure of stay out, as long as enough are left, because nobody checks them here. In the app someone does, and Anna says so.
  - Ten dishes take over the old bills (slots 1 to 10; 1, 2 and 8 sell best), the rest are added. Every old bill is worked out again, so it always adds up. A second photo starts from the same two months (`sample_had`).
  - The sections stay in the order of their paper. Pictures are matched by words in `lib/own-menu.ts`; a wrong picture is worse than none, so a dish we have nothing for shows its name on a card. New pictures go into the app's `public/demo/cut/` and come along with the build.
  - Our own sample menu is for people who don't have theirs at hand. It never takes the place of a menu they have already given.
  - The reader and its engine are 8 MB, so they are fetched only when someone taps the button, while they take the photo.
- **Stock, office orders and a second outlet (Jan 2027)** are in Pro. What they need is set up when Anna gets there, by the app's own code (`first: "bare"`, `"week"`, `"form"`, `"asked"`, `"offered"`, `"agreed"`, `"second"`; `demo/pro.ts` in the app's repo), so it fits the visitor's own menu too. The second outlet is taken away again as soon as they go on (`apart`), because everything else is about one cafe. Other dishes empty the shelves and the office's request (`clear` in `lib/tour.ts`). Someone who has looked at two things from Pro is shown Pro at the end.
- A step can point at something (`point`), move on when it has happened (`done`), and do it for the visitor (`show`). When it takes more than one tap, `point` is a list and she points at the last one that is on the screen. `wait` lets people see a page before she points. Everything she points at is named by CSS or by the words on it, so if those change in the app, change them here too.
- Anything that would leave the demo (WhatsApp, UPI, calls, maps, files, printers) is stopped and shown on a card instead. The guests' numbers start with six zeros, so they are nobody's.
- `quiet` in a link opens it without Anna, for visits and calls.
- To check it: go through every part on a 360px phone and on a computer, with "Show me" and also by hand. "Show me" taps things that are out of sight, so only a real tap finds a button that nobody can see.

## Design

The owner chose this look from two pictures (Jan 2027): a real cafe. It is the same in the app, in the demo and here.

- Three materials: photographs of one cafe, paper, and the steel and wood in the photos. Something to read or to tap lies on paper or stands on a table. No floating cards, no pills, no glossy or 3D icons, no gradients as decoration.
- One family of letters, Anek Latin, from narrow to very wide. Headlines are wide and heavy, three lines at most on a phone. One orange for what to do next, and nothing else is orange.
- Bright by day, lamps on in the evening, by the visitor's own clock. Everything must be readable in both: text over a photo needs the soft wash in the room's `::after`, and 4.5 to 1 against what is behind it.
- The homepage is one order on its way through the cafe. Each of the five places fills the screen and slides over the one before. What the visitor picks at the table is what the kitchen cooks and what gets paid, but nothing has to be tapped.
- After that only what an owner asks: the film of the real app, the website, everything on one card, the comparison, the prices, who is behind it, questions. It is half as long as the page before it. Keep it that way: something new takes the place of something old.
- `--bar` is the room Anna's bar takes at the bottom. Nothing to tap may be under it.
- An answer to a tap starts at once and is over in about half a second. Only `translate`, `scale`, `rotate` and `opacity` move. With less motion asked for, nothing moves and everything still works.
- From 64rem the words stand on the left and the cafe on the right. Below that, also on a tablet held upright, it is the phone's order.
- Photos stay under 100 KB each. They are made with AI: no people, no readable words, no logos.
- The demo at `/start` is a place of its own, always in the evening. Its rules are under "The guided demo".
- Tried and removed: a 3D film at the top, 3D icons, a phone in any colour, cards that flip, Anna walking over the page.

Write short, plain sentences in sentence case. Buttons say what happens.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
