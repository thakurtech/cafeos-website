# CafeOS website: guide for AI agents and developers

Marketing site for CafeOS. Next.js App Router, TypeScript, plain CSS. No database and no required environment variables.
The product itself is a separate repo: `thakurtech/cafeos-app`.

## Where things are

| Change | File |
|---|---|
| Prices, features, answers, phone number | `content/site.ts` |
| Privacy, terms and refunds pages | `content/legal.ts` |
| Money maths, WhatsApp and payment links | `lib/logic.ts` |
| Page order | `app/page.tsx` |
| The look: posters | The homepage: `app/home.css`. The demo: `app/start/tour.css`. The other pages and what they share: `app/globals.css` (`.pt` is the poster at the top of a small page). Giant words: `components/big.tsx`, and `lib/letters.ts`, which knows how wide every letter of Anton is |
| The order that runs at the top: tap a dish and it goes to the kitchen, gets cooked and is paid | `components/order-line.tsx`, words in `order` and `dishes` in `content/site.ts`, pictures in `public/cut/` |
| "They scan. They order.", a guest's phone that works, and the same phone filling the screen at `/table` | `components/guests.tsx` (`GuestPhone`), `components/guest-table.tsx`, words in `guests` in `content/site.ts` |
| "You see everything.", the owner's phone: tap a table | `components/today.tsx` |
| Gift cards and the stamp card | `components/back.tsx` |
| "And the rest.": tap a word, and it says what it does | `components/rest.tsx`, words in `extras` in `content/site.ts` |
| Plans, with the comparison to a usual POS | `components/plans.tsx`, `compare` and `plans` in `content/site.ts`. Keep one honest line ("Not yet."): orders from delivery apps don't come in by themselves |
| "Your own website.", five phones | `components/sites.tsx`, words in `sites` in `content/site.ts`. `public/sites/` holds films of the real page in the app, one per design. If a design changes in the app, film it again |
| Sound: off until the visitor turns it on | `lib/sound.ts` (effects made on the spot, music, voice). `fx()` is called where things happen. `public/voice/` has one recording for each line in `spoken()` in `content/site.ts` and for Anna's lines in `content/tour.ts`, made with the open Kokoro voice `af_heart`; when a line changes, record it again under the name `voiceFile()` gives, or the test fails. `music.mp3` is an 8-second loop of our own film music |
| Anna on the homepage: one slim bar at the bottom that says one thing about the poster in view | `components/anna-bar.tsx`, her drawing in `components/figure.tsx` and `lib/anna.ts`, words in `guide` in `content/site.ts`. Three still bodies and a head in `public/guide/anna-*.svg` (traced from AI-made pictures the owner supplied), with eyes, brows and mouth drawn and moved by code. Owner's rules: she must not cover anything; she never stops in the middle of a sentence; her words light up as she says them; she stands still, because sliding or tilting looked like a paper cut-out. She says she is virtual and never claims to be a person. No AI |
| Founder section | `founder` in `content/site.ts`, layout in `app/page.tsx` |
| The guided demo at `/start`: Anna shows the visitor's own cafe working | Words, parts, the menu, what she points at, kinds of place: `content/tour.ts`. The conversation and buttons: `components/tour.tsx`. The screens, the giant words, Ask Anna, the savings page, the price slip: `components/tour-stage.tsx`. The sample cafe behind it: `lib/tour.ts`. Look: `app/start/tour.css`. See "The guided demo" below |
| The visitor's own menu, from a photo | The photo on the table: `MenuShot` in `components/tour-stage.tsx`. What happens with it: `photo` and `serve` in `components/tour.tsx`. Which picture a dish gets, and which ten dishes take over the old bills: `lib/own-menu.ts`. Into the sample cafe: `own` in `lib/tour.ts`. The reader: `public/demo/read/`, built from the app. Our sample menu: `public/start/menu.webp` |
| A demo link with a cafe's name on it, for the team | `/start/link` (not listed anywhere), `components/link-maker.tsx`, `makeLink` and `readLink` in `lib/tour.ts` |
| The short form, on the contact page only (questions in `content/site.ts`) | `components/sign-up.tsx`, fields in `public/__forms.html` |
| Google button in the sign up | `components/google-fill.tsx` |
| The 30-second film, playing inside the page | `components/film.tsx`. The owner asked for it embedded: never open it in a window or full screen. Call it "See it in action", never an ad. `public/video/launch-wide.mp4` and `launch-tall.mp4` are for computers and phones, `-loop.mp4` their silent previews, `launch.vtt` the captions. It is drawn by `scripts/film/film.html` and filmed by `scripts/film/make.py` (two minutes for each shape). When a screen it shows changes in the app, replace its picture in `scripts/film/screens/` and film it again. `ad.mp4` and `cafeos.mp4` are older films, kept because their links were shared |
| Photos | `public/photos/founder.webp` is a real photo of Sumit: do not alter the face. Dishes cut out of their photos (AI-made): `public/cut/` |
| Colours, type, layout | `app/globals.css` (tokens at the top) |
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
- When Anna asks something she is large, with large words and large answers. When she shows something she is small, between the screen and the menu, and never covers a screen. `smooth()` moves her between the two.
- It is made of posters, like the app: each of the five words has its colour (orders orange, kitchen green, payments mango, guests plum, money blue), the place stands behind the screen in giant letters ("Table 4", "Kitchen", "At home"), and Anna stands on white. Anna asks her questions in front of the visitor's own name in giant letters, in their colour. The name is split and sized by `lines()` and `width()`, so it always fits. Each place is seen whole for a moment, then the screen grows until it can be used (`SPOTS` in `components/tour-stage.tsx`, `at` and `who` of a part).
- The owner turned down photos of a room around the screens (2 Jan 2027: "terrible") and a small 3D cafe (Dec 2026). He likes Anna and big letters. Don't bring the other two back.
- What is written is on paper: the savings, Ask Anna, the price as a printed bill. The order that plays ends with the day printed by the app itself and shown large (`Printed`); it is a copy of the app's own drawing, so it is always right.
- Flat colour, giant letters, food and white paper: no icons beside words, no pills, no shadows, no cards floating about. Only `translate`, `scale` and `opacity` move. Class names here start with `tr-`; short ones like `story`, `big`, `away` and `foot` may already mean something elsewhere.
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

Posters. The owner chose this on 2 January 2027 from drawings ("Yes, but bolder"), after turning down photos of a room, 3D icons and anything that looked like a usual software page. The app has the same look (`AGENTS.md` there, rules 82 to 121).

- Every part has one flat colour to the edges, one line in giant letters (Anton, capitals, exactly as wide as its place) and one thing to use. Everything else is Rethink Sans.
- Colours: orange `#d2400d`, deep orange `#a93209`, mango `#f6b03c`, green `#14392d`, plum `#6d2350`, blue `#1f4b99`, peach `#f7b196`, pale `#e9ece6`, ink `#141a17`. No two neighbours have the same ground. Text always has enough contrast on its ground.
- The food is the picture: dishes cut out of their photos, in front of the letters. No icons, no people but Anna and Sumit, no shadows, gradients or glass. White is for reading and for paper.
- Few words. One line says what a part is for; the thing to use shows it. Only features that work today.
- One order runs down the homepage: what a visitor taps goes to the kitchen and onto the day's total. Each poster slides over the one before.
- An answer to a tap starts at once and is over in about half a second. Scroll effects only move, resize or fade (`translate`, `scale`, `rotate`, `opacity`), in CSS only (`animation-timeline: view()`). A browser without it shows the finished page, so never hide content any other way. Check every change with less motion switched on.
- Anna has the bottom bar to herself. Nothing else may be fixed down there, and nothing may end up underneath her.
Write short, plain sentences in sentence case. Buttons say what happens.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
