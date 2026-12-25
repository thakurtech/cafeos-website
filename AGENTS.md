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
| The card visitors use in each feature block | `components/feature-cards.tsx` |
| Day, earnings and occasions sections | `components/sell.tsx`, words in `content/site.ts` |
| Sign up form | `components/sign-up.tsx` |
| Photos (AI-generated people, transparent WebP) | `public/photos/` |
| Colours, type, layout | `app/globals.css` (tokens at the top) |
| Tests | `tests/logic.test.ts` |

## Commands

- `npm install`, then `npm run dev`
- `npm run check` runs types, tests and the build. It must pass before every push.

## Rules

1. Do not invent customers, reviews, ratings, revenue or usage numbers.
2. Mark a plan item `ready` only if it works end to end in the product, including saving to the backend. Otherwise it is `building`.
3. A plan takes online payment only when every item in it is `ready` (`planAction`). Until then the button books a setup. `promises` must match `content/legal.ts`. Keep the note under the plans and the "Is everything ready today?" answer true.
4. This repo may be public. Never commit keys or passwords. Anything named `NEXT_PUBLIC_` is visible to visitors.
5. Forms send nothing to a server. They open WhatsApp and the visitor presses send. If you add storage, update the privacy text in `content/legal.ts`.
6. Put copy in `content/site.ts`, not in components, when it describes the product.
7. Keep it usable on a 360px phone, by keyboard and with reduced motion.

## Design

Very large tight headlines, cut-out photos, white floating cards and a lot of empty space. One typeface (Rethink Sans).
Colours: pale grey-green, white, near-black, one orange for actions, one deep green. One feature per block, never behind tabs.
Every feature block has one small thing to use. Cards that hold buttons never drift, because moving buttons are hard to tap.
Write short, plain sentences in sentence case. Buttons say what happens.
