# CafeOS website

The marketing site for CafeOS: a live ordering demo, savings calculator, plans with a running bill, searchable questions and WhatsApp contact.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. You need Node 22.18 or newer.

## Change it

Prices, features, questions and the phone number are all in [`content/site.ts`](content/site.ts).
To mark a feature as available, change its `status` from `"soon"` to `"ready"`.

Using ChatGPT, Claude or another AI? Point it at this repo and ask it to read [`AGENTS.md`](AGENTS.md) first.

## Take payments online

Without setup, the subscribe button opens WhatsApp with the order written. To send people to Razorpay instead:

1. Create a payment or subscription link in Razorpay for the plan price.
2. Add it as `NEXT_PUBLIC_PAY_STARTER` in your host's environment variables. `.env.example` lists the others.
3. Redeploy.

The link is used for one outlet. Larger orders still go to WhatsApp.

## Deploy

Import the repo at https://vercel.com/new and keep the default settings. Every push to `main` then goes live.

## Before you advertise

- [ ] Check the trial, cancellation and payment answers in `content/site.ts`
- [ ] Add terms and refund pages, which payment providers usually ask for
- [ ] Set `NEXT_PUBLIC_SITE_URL` once you have a domain
