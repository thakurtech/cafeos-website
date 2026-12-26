"use client";

import { useState } from "react";
import { FREE_MONTHS, plans } from "@/content/site";
import { deal, planAction, rupees, type Pay } from "@/lib/logic";

/** Yearly comes first because it is the better deal. The crossed-out price is always what paying monthly really costs. */
export function Plans() {
  const [pay, setPay] = useState<Pay>("yearly"), yearly = pay === "yearly";
  return (
    <>
      <div className="pay-pick" role="radiogroup" aria-label="How you pay">
        {(["yearly", "monthly"] as const).map((k) => <label key={k}><input type="radio" name="pay" value={k} checked={pay === k} onChange={() => setPay(k)} /><span><b>{k === "yearly" ? "Yearly" : "Monthly"}</b><small>{k === "yearly" ? `${FREE_MONTHS} months free` : "By autopay"}</small></span></label>)}
      </div>
      <div className="plans">
        {plans.map((p) => {
          const go = planAction(p, pay), d = deal(p.price);
          return (
            <article key={p.id} className={p.id === "growth" ? "best" : undefined}>
              <h3>{p.name}</h3>
              <p>{p.forWhom}</p>
              <div className="price" aria-live="polite">
                {yearly && <s><span className="sr">Paying monthly: </span>{rupees(p.price)}</s>}
                <strong>{rupees(yearly ? d.each : p.price)}<small> a month</small></strong>
              </div>
              <p className="paid">{yearly ? <><b>{rupees(d.year)} once a year,</b> not {rupees(d.full)}.<em>You save {rupees(d.save)}</em></> : <><b>{rupees(p.price)} by autopay each month.</b> That&rsquo;s {rupees(d.full)} over a year.<button type="button" onClick={() => setPay("yearly")}>Save {rupees(d.save)} with yearly</button></>}</p>
              <ul>{p.includes.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
              <a className={p.id === "growth" ? "btn" : "btn line"} href={go.href}>{go.label}<span className="sr"> on {p.name}, {pay}</span></a>
            </article>
          );
        })}
      </div>
      <p className="note">{yearly ? "Your price stays fixed for the whole year, and it doesn't renew by itself. We ask you first." : "Your bank or UPI app tells you at least a day before each payment, and you can cancel autopay there at any time."} Prices are per outlet. Some features are still being finished, so we agree your start date and what is included before you pay.</p>
    </>
  );
}
