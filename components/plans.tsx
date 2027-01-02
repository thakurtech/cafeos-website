"use client";

import { useState, type CSSProperties } from "react";
import { FREE_MONTHS, plans } from "@/content/site";
import { deal, planAction, rupees, type Pay } from "@/lib/logic";
import { fx } from "@/lib/sound";

/** Three printed bills. On a phone one lies on the table at a time. Yearly comes first because it is the better deal, and the only price crossed out is what twelve monthly payments really cost. */
export function Plans() {
  const [pay, setPay] = useState<Pay>("yearly"), [at, setAt] = useState(1), year = pay === "yearly";
  return (
    <>
      <div className="pl-top"><div className="words" role="group" aria-label="Plan">{plans.map((p, i) => <button type="button" key={p.id} aria-pressed={i === at} onClick={() => { fx("print"); setAt(i); }}>{p.name}</button>)}</div>
        <div className="two" role="radiogroup" aria-label="How you pay">{(["yearly", "monthly"] as const).map((k) => <label key={k}><input type="radio" name="pay" value={k} checked={pay === k} onChange={() => { fx("print"); setPay(k); }} /><span>{k === "yearly" ? "Yearly" : "Monthly"}</span></label>)}</div></div>
      <div className="bills">
        {plans.map((p, i) => { const go = planAction(p, pay), d = deal(p.price); return (
          <article key={p.id} className={`paper torn bill${i === at ? " on" : ""}`} style={{ "--i": i } as CSSProperties}>
            <header><h3>{p.name}</h3><p>{p.forWhom}</p></header>
            <ul>{p.includes.map((x) => <li key={x.name}>{x.name}</li>)}</ul>
            {year ? <dl><div><dt>12 months</dt><dd><s>{rupees(d.full)}</s></dd></div><div><dt>{FREE_MONTHS} months free</dt><dd>&minus;{rupees(d.save)}</dd></div><div className="sum"><dt>For the year</dt><dd>{rupees(d.year)}</dd></div></dl> : <dl><div><dt>Over a year</dt><dd>{rupees(d.full)}</dd></div><div><dt>Yearly would be</dt><dd>{rupees(d.year)}</dd></div><div className="sum"><dt>Each month</dt><dd>{rupees(p.price)}</dd></div></dl>}
            <p className="each">{year ? <>That&rsquo;s <b>{rupees(d.each)} a month</b>, and it can&rsquo;t change during the year.</> : <>By autopay. Cancel before your next payment.</>}</p>
            <a className="btn" href={go.href}>{go.label}<span className="sr"> on {p.name}, {pay}</span></a>
          </article>); })}
      </div>
      <p className="note">{year ? "It doesn’t renew by itself. We ask you first." : "Your bank or UPI app tells you at least a day before each payment, and you can cancel autopay there at any time."} Prices are per outlet. We agree your start date and what is included before you pay.</p>
    </>
  );
}
