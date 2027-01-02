"use client";

import Link from "next/link";
import { useState } from "react";
import { FREE_MONTHS, plans, promises } from "@/content/site";
import { deal, planAction, rupees, type Pay } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { Big } from "./big";

/** Yearly comes first because it is the better deal. The crossed-out price is always what paying monthly really costs. On a phone one plan shows at a time and the poster takes its colour. */
export function Plans() {
  const [pay, setPay] = useState<Pay>("yearly"), [at, setAt] = useState(0), yearly = pay === "yearly";
  return (
    <section className={`po po-plans ${plans[at].id}`} id="plans" data-say="plans" aria-labelledby="t-plans">
      <Big id="t-plans" lines={["From ₹499", "a month."]} />
      <div className="pl-pick">
        <div className="pl-pay" role="radiogroup" aria-label="How you pay">{(["yearly", "monthly"] as const).map((k) => <label key={k}><input type="radio" name="pay" value={k} checked={pay === k} onChange={() => { fx("tap"); setPay(k); }} /><span>{k === "yearly" ? `Yearly, ${FREE_MONTHS} months free` : "Monthly"}</span></label>)}</div>
        <div className="pl-names" role="group" aria-label="Plans">{plans.map((p, i) => <button type="button" key={p.id} aria-pressed={i === at} onClick={() => { fx("flip", i * 2); setAt(i); }}>{p.name}</button>)}</div>
      </div>
      <div className="pl">
        {plans.map((p, i) => {
          const go = planAction(p, pay), d = deal(p.price);
          return (
            <article key={p.id} className={`${p.id}${i === at ? " on" : ""}`}>
              <h3>{p.name}</h3>
              <p className="pl-for">{p.forWhom}</p>
              <p className="pl-price" aria-live="polite">{yearly && <s><span className="sr">Paying monthly: </span>{rupees(p.price)}</s>}<b>{rupees(yearly ? d.each : p.price)}</b><span> a month</span></p>
              <p className="pl-paid">{yearly ? <><b>{rupees(d.year)} once a year</b>, not {rupees(d.full)}. You save {rupees(d.save)}.</> : <><b>{rupees(p.price)} by autopay each month.</b> That&rsquo;s {rupees(d.full)} over a year.</>}</p>
              <ul>{p.includes.map((x) => <li key={x.name}>{x.name}</li>)}</ul>
              <a href={go.href}>{go.label}<span className="sr"> on {p.name}, {pay}</span></a>
            </article>
          );
        })}
      </div>
      <p className="pl-note">{yearly ? "Your price stays fixed for the whole year, and it doesn’t renew by itself. We ask you first." : "Your bank or UPI app tells you at least a day before each payment, and you can cancel autopay there at any time."} Prices are per outlet. We agree your start date and what is included before you pay.</p>
      <details className="pl-more"><summary>What we promise</summary><dl>{promises.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}</dl><p><Link href="/refunds">Read the refund policy</Link></p></details>
    </section>
  );
}
