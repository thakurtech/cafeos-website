# CafeOS website

The marketing site for CafeOS: one order on its way through a real cafe, everything it does on one card, the plans, and a guided demo with the visitor's own cafe in it.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. You need Node 22.18 or newer.

## Change it

Prices, features, questions and the phone number are all in [`content/site.ts`](content/site.ts).
When a plan item works in the product, change its `status` from `"building"` to `"ready"`.

Using ChatGPT, Claude or another AI? Point it at this repo and ask it to read [`AGENTS.md`](AGENTS.md) first.

## Take payments online

Without setup, the plan buttons open WhatsApp with a setup request written. To send people to Razorpay instead:

1. Create a payment or subscription link in Razorpay for the plan price.
2. Add it as `NEXT_PUBLIC_PAY_STARTER` in your host's environment variables. `.env.example` lists the others.
3. Redeploy.

The link is used only once every item in that plan is `ready`.

## Deploy

The site is hosted on Netlify, whose free plan allows business sites. Import the repo there and keep the settings from `netlify.toml`. Every push to `main` then goes live, but only if the types, tests and build pass.

## Before you advertise

- [ ] Check the readiness, cancellation and payment answers in `content/site.ts`
- [ ] Have someone qualified review `content/legal.ts`, and add your registered business name and address
- [ ] Set `NEXT_PUBLIC_SITE_URL` once you have a domain
