# CafeOS website: guide for AI agents and developers

Marketing site for CafeOS. Next.js App Router, TypeScript, plain CSS. No database and no required environment variables.
The product itself is a separate repo: `thakurtech/cafe-os`.

## Where things are

| Change | File |
|---|---|
| Prices, features, questions, phone number | `content/site.ts` |
| Savings maths, plan suggestions, payment links, question search | `lib/logic.ts` |
| Order of sections and hero text | `app/page.tsx` |
| Main feature explanations | `stories` in `content/site.ts`, demos in `components/tour-demos.tsx` |
| One section | `components/<section>.tsx` |
| Colours, type, layout | `app/globals.css` (tokens at the top) |
| Tests | `tests/logic.test.ts` |

## Commands

- `npm install`, then `npm run dev`
- `npm run check` runs types, tests and the build. It must pass before every push.

## Rules

1. Do not invent customers, reviews, ratings, revenue or usage numbers.
2. A feature is `ready` only if it works end to end in the product, including saving to the backend. Otherwise it is `soon`.
3. A plan becomes purchasable by itself once one of its own features is `ready`. Do not bypass `isOnSale`.
4. This repo may be public. Never commit keys or passwords. Anything named `NEXT_PUBLIC_` is visible to visitors.
5. Forms send nothing to a server. They open WhatsApp and the visitor presses send. If you add storage, update `app/privacy/page.tsx`.
6. Put copy in `content/site.ts`, not in components, when it describes the product.
7. Keep it usable on a 360px phone, by keyboard and with reduced motion.

## Design

Colours: haldi yellow, rani pink, pista green, cream paper, espresso ink. Use them as full blocks, without gradients or shadows.
Bagel Fat One is for headings only and has no ₹ sign, so prices use Anek Latin. The awning and the order ticket are the signature shapes. Do not add more.
Write short, plain sentences in sentence case. Buttons say what happens.
