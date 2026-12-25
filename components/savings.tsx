"use client";

import { useState } from "react";
import { getPlan, rupees, savings } from "@/lib/logic";

const fields = [
  { key: "orders", label: "Delivery app orders a month", min: 0, max: 2000, step: 10, show: (n: number) => n.toLocaleString("en-IN") },
  { key: "average", label: "Average order", min: 50, max: 1500, step: 10, show: rupees },
  { key: "commission", label: "Commission you pay", min: 5, max: 40, step: 1, show: (n: number) => `${n}%` },
  { key: "direct", label: "Orders from regulars who could order direct", min: 0, max: 60, step: 1, show: (n: number) => `${n}%` },
] as const;

export function Savings() {
  const [v, setV] = useState({ orders: 300, average: 350, commission: 25, direct: 20 });
  const r = savings(v);
  const price = getPlan("starter").price;

  return (
    <div className="wrap split">
      <div>
        <h2>Keep more from the regulars you already have</h2>
        <p className="lead">
          Delivery apps are good at finding new guests. For people who already love your place, a direct order
          saves the commission. Put in your own numbers.
        </p>
        <div className="sliders">
          {fields.map((f) => (
            <label key={f.key}>
              <span>{f.label}</span>
              <output>{f.show(v[f.key])}</output>
              <input
                type="range" min={f.min} max={f.max} step={f.step} value={v[f.key]}
                aria-valuetext={f.show(v[f.key])}
                style={{ "--fill": `${((v[f.key] - f.min) / (f.max - f.min)) * 100}%` } as React.CSSProperties}
                onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
      </div>
      <div className="result" aria-live="polite">
        {r.net > 0 ? (
          <>
            <p>You could keep about</p>
            <p className="big">{rupees(r.net)}</p>
            <p>more each month</p>
          </>
        ) : (
          <>
            <p>At these numbers, savings alone</p>
            <p className="big">won&rsquo;t cover it</p>
            <p>so choose CafeOS for faster tables, not commission</p>
          </>
        )}
        <dl>
          <div><dt>{r.moved.toLocaleString("en-IN")} orders come direct, commission saved</dt><dd>{rupees(r.kept)}</dd></div>
          <div><dt>Starter plan</dt><dd>−{rupees(price)}</dd></div>
        </dl>
        <small>An estimate from your numbers. Delivery costs and online payment fees are not included.</small>
      </div>
    </div>
  );
}
