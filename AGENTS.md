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
| The live 3D counter in the hero | `components/counter.tsx` (buttons, words), `lib/counter/index.ts` (what each thing does, camera, taps), `things.ts` (the objects), `draw.ts` (what is on the screens, cards and bill). Words in `counter` in `content/site.ts`. `public/counter/` holds a still picture of the same scene: it shows first, and stays when there is no WebGL or the visitor saves data. If you move things, make those two pictures again (1665x649 and 705x764, transparent, from `mountCounter` with `still: true`) |
| Movement tied to the scroll, and between pages | The last block of `app/globals.css` |
| Cards that lean and buttons that pull, mouse only | `components/alive.tsx` |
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
| Video, and the full-screen player that grows out of the button | `components/film.tsx`. Call it "See it in action", never an ad. `public/video/launch-wide.mp4` and `launch-tall.mp4` are the ad for computers and phones, `-loop.mp4` their silent previews, `launch.vtt` the captions. `ad.mp4` and `cafeos.mp4` are older films, kept because their links were shared |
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

Very large tight headlines, live 3D things, cut-out photos, white floating cards and a lot of empty space. One typeface (Rethink Sans).
Colours: pale grey-green, white, near-black, one orange for actions, one deep green. One feature per block, never behind tabs, and only features that work today.
Every feature block has one small thing to use, and it should feel good: bills print, cards turn, passes get stamped.
The owner asked for a page that moves and responds (Dec 2026). Keep these limits:
- The hero counter shows each thing once, about two seconds each, and stops at the first touch, when it leaves the screen, or with its pause button. After that it moves only when someone taps, drags, tilts the phone, points or scrolls, and it stops drawing when nothing moves.
- Quick beats slow: an answer to a tap starts at once and is over in about half a second. Reveals are finished by the time a thing is properly on screen.
- Scroll effects may only move, resize or fade (`translate`, `scale`, `rotate`, `opacity`). `clip-path`, `mask` and filters made phones stutter.
- 3D is built in small steps (`breathe()`), so the page never freezes while it loads. Shapes with the same material are joined (`pack()`). Keep one frame under 80 draw calls.
- Sections come in with the scroll, in CSS only (`animation-timeline: view()`). A browser without it shows the finished page, so never hide content any other way.
- "Follow one order" stays the only scene that holds the page while you scroll. Its four buttons do the same thing, and it swaps without movement when someone asks for less motion.
- The film on the front phone in "A website they'll play with" and the preview of the ad play only while in view, without sound. 3D icons turn once when seen and when touched.
- Colours change in three places: the hero glow and "Your own app", because the visitor picks a colour, and the day section, because the sky follows the hour.
- Cards that hold buttons never drift, because moving buttons are hard to tap.
Write short, plain sentences in sentence case. Buttons say what happens.
