"use client";

import { useState } from "react";
import { features, groups } from "@/content/site";
import { getPlan } from "@/lib/logic";

export function FeatureMenu() {
  const [readyOnly, setReadyOnly] = useState(false);
  return (
    <div className="wrap">
      <div className="head">
        <h2>The full menu</h2>
        <div className="head-side">
          <p className="lead">Everything CafeOS does, and the plan each item comes with. Tap one to read more.</p>
          <label className="switch">
            <input type="checkbox" checked={readyOnly} onChange={(e) => setReadyOnly(e.target.checked)} />
            <span>Only show what works today</span>
          </label>
        </div>
      </div>
      <div className="card-menu">
        {groups.map((g) => (
          <section key={g.id}>
            <h3>{g.name}</h3>
            {features
              .filter((f) => f.group === g.id && (!readyOnly || f.status === "ready"))
              .map((f) => (
                <details key={f.name}>
                  <summary>
                    <span className="item">{f.name}</span>
                    {f.status === "soon" && <span className="soon">Coming soon</span>}
                    <span className="dots" aria-hidden="true" />
                    <span className="plan-tag">{getPlan(f.plan).name}</span>
                  </summary>
                  <p>{f.detail}</p>
                </details>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
