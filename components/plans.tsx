"use client";

import { useState } from "react";
import { plans, site, type PlanId } from "@/content/site";
import { checkout, getPlan, isOnSale, planFeatures, rupees, suggestPlan, type Need } from "@/lib/logic";

const needs: { id: Need; label: string }[] = [
  { id: "orders", label: "Faster ordering" },
  { id: "regulars", label: "Regulars coming back" },
  { id: "team", label: "Staff and stock control" },
];

export function Plans() {
  const [plan, setPlan] = useState<PlanId>("starter");
  const [outlets, setOutlets] = useState(1);
  const [need, setNeed] = useState<Need | null>(null);

  const chosen = getPlan(plan);
  const pay = checkout(chosen, outlets);
  const included = plan === "starter" ? null : plan === "growth" ? "Starter" : "Growth";

  const answer = (n: number, wanted: Need | null) => {
    setOutlets(n);
    setNeed(wanted);
    if (wanted) setPlan(suggestPlan(n > 1 ? "many" : "one", wanted));
  };

  return (
    <div className="wrap">
      <div className="head">
        <h2>Pick a plan, check the bill</h2>
        <p className="lead head-side">
          One flat price per outlet, every month. No commission on direct orders. Try it free for {site.trialDays} days first.
        </p>
      </div>

      <div className="finder">
        <div className="ask">
          <span id="outlets-label">How many outlets do you have?</span>
          <span className="count" role="group" aria-labelledby="outlets-label">
            <button type="button" onClick={() => answer(Math.max(1, outlets - 1), need)} aria-label="One outlet fewer" disabled={outlets === 1}>−</button>
            <b aria-live="polite">{outlets}</b>
            <button type="button" onClick={() => answer(Math.min(50, outlets + 1), need)} aria-label="One outlet more">+</button>
          </span>
        </div>
        <div className="ask">
          <span id="need-label">What would help you most?</span>
          <span className="chips" role="group" aria-labelledby="need-label">
            {needs.map((n) => (
              <button type="button" key={n.id} aria-pressed={need === n.id} onClick={() => answer(outlets, n.id)}>{n.label}</button>
            ))}
          </span>
        </div>
      </div>

      <div className="plans">
        <fieldset>
          <legend className="sr">Plan</legend>
          {plans.map((p) => (
            <label key={p.id} className="plan">
              <input type="radio" name="plan" checked={plan === p.id} onChange={() => { setPlan(p.id); setNeed(null); }} />
              <span className="plan-name">{p.name}</span>
              <span className="plan-price">{rupees(p.price)}<small> a month</small></span>
              <span className="plan-for">{p.forWhom}</span>
              {!isOnSale(p.id) && <span className="soon">Coming soon</span>}
            </label>
          ))}
        </fieldset>

        <div className="slip bill" aria-live="polite">
          <header><b>Your bill</b><span>{chosen.name}</span></header>
          <ul className="bill-items">
            {included && <li><span>Everything in {included}</span></li>}
            {planFeatures(plan).map((f) => (
              <li key={f.name}><span>{f.name}</span>{f.status === "soon" && <em>Coming soon</em>}</li>
            ))}
          </ul>
          <dl>
            <div><dt>{rupees(chosen.price)} × {outlets} outlet{outlets > 1 ? "s" : ""}</dt><dd>{rupees(chosen.price * outlets)}</dd></div>
            <div><dt>Commission on direct orders</dt><dd>₹0</dd></div>
            <div className="total"><dt>Each month</dt><dd>{rupees(chosen.price * outlets)}</dd></div>
          </dl>
          <a className="btn btn-rani wide" href={pay.href} target="_blank" rel="noopener">
            {pay.kind === "waitlist" ? `Tell me when ${chosen.name} is ready` : pay.kind === "pay" ? `Subscribe to ${chosen.name}` : `Subscribe on WhatsApp`}
          </a>
          <p className="bill-note">
            {pay.kind === "waitlist"
              ? "You can't be charged for this plan yet. Starter works today, and you can move up later."
              : pay.kind === "pay"
                ? "You'll pay on Razorpay's secure page."
                : "Opens WhatsApp with your order written. We reply with a payment link."}
          </p>
          {pay.kind !== "waitlist" && <a className="text-link" href="#demo">Start with a free trial instead</a>}
        </div>
      </div>
    </div>
  );
}
