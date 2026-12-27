# CafeOS website: guide for AI agents and developers

Marketing site for CafeOS. Next.js App Router, TypeScript, plain CSS. No database and no required environment variables.
The product itself is a separate repo: `thakurtech/cafe-os`.

## Where things are

| Change | File |
|---|---|
| Prices, features, answers, phone number | `content/site.ts` |
| Privacy, terms and refunds pages | `content/legal.ts` |
| Money maths, WhatsApp and payment links | `lib/logic.ts` |
| Page order and hero | `app/page.tsx` |
| "Follow one order", the scene that moves as you scroll | `components/trip.tsx`, words in `trip` in `content/site.ts`, food photos in `public/food/` (AI-made) |
| "Your own app, in your colour", the phone visitors can play with | `components/pocket.tsx`, words in `pocket` and `pocketMenu` in `content/site.ts`. Its colours match `lib/colors.ts` in the app |
| "A website they'll play with", five phones | `components/sites.tsx`, words in `sites` in `content/site.ts`. `public/sites/` holds films of the real page in the app, one per design. If a design changes in the app, film it again |
| 3D icons that turn | `components/icon.tsx`, pictures in `public/i3/`. They are made in the app repo (`scripts/icons`); copy from its `public/i3/`, never draw new ones here |
| The card visitors use in each feature block | `components/feature-cards.tsx` |
| Guest demo opened by the QR code | `app/table/`, `components/guest-table.tsx`, `components/order-menu.tsx` |
| Day and earnings sections | `components/sell.tsx`, words in `content/site.ts` |
| Comparison and founder sections | `compare` and `founder` in `content/site.ts`, layout in `app/page.tsx` |
| Sign up (questions in `content/site.ts`) | `components/sign-up.tsx`, page `app/start/`, fields in `public/__forms.html` |
| Google button in the sign up | `components/google-fill.tsx` |
| Video | `components/film.tsx`. `public/video/ad.mp4` is the film, `ad-loop.mp4` its silent preview, `ad.vtt` the captions. `cafeos.mp4` is the old explainer, kept because its link was shared |
| Photos (transparent WebP; AI-generated people except `founder.webp`, a real photo: do not alter the face) | `public/photos/` |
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
5. The sign up is stored by Netlify Forms. A new field must be added in `public/__forms.html`, `components/sign-up.tsx` and the privacy text in `content/legal.ts`. If sending fails, keep what the visitor typed and offer WhatsApp.
6. Put copy in `content/site.ts`, not in components, when it describes the product.
7. Do not ask visitors to type their cafe name to personalise the page. It was tried and removed. A `/table#Cafe%20Name` link can carry a name for sales visits; it never reaches a server.
8. Demos must say they are demos wherever they could look like real payment.
9. Keep it usable on a 360px phone, by keyboard and with reduced motion.

## Design

Very large tight headlines, cut-out photos, white floating cards and a lot of empty space. One typeface (Rethink Sans).
Colours: pale grey-green, white, near-black, one orange for actions, one deep green. One feature per block, never behind tabs, and only features that work today.
Every feature block has one small thing to use, and it should feel good: bills print, cards turn, passes get stamped.
Motion answers a tap. The one exception is "Follow one order": it moves with the scroll, its four buttons do the same thing, and it swaps without movement when someone asks for less motion. Keep it the only scene of its kind. The film on the front phone in "A website they'll play with" plays only while it is in view, can be paused, and is the only one fetched. 3D icons turn once when seen and when touched. The hero cards land once. Colours change in two places only: the day section, because the sky follows the hour, and "Your own app", because the visitor picks a colour. Cards that hold buttons never drift, because moving buttons are hard to tap.
Write short, plain sentences in sentence case. Buttons say what happens.
