"use client";

import { useEffect, useState } from "react";
import { orderStages, sampleMenu } from "@/content/site";
import { rupees } from "@/lib/logic";
import { useCafe } from "./cafe";

/** The guest's side of QR ordering. Used in the feature block and on /table. Nothing is charged or sent. */
export function OrderMenu({ cafe }: { cafe?: string }) {
  const { name } = useCafe();
  const [n, setN] = useState<number[]>(sampleMenu.map((_, i) => (i ? 0 : 1)));
  const [paid, setPaid] = useState(0);
  const [stage, setStage] = useState(0);
  const total = sampleMenu.reduce((s, d, i) => s + d.price * n[i], 0);
  const last = orderStages.length - 1;

  useEffect(() => {
    if (!paid || stage >= last) return;
    const t = setTimeout(() => setStage(stage + 1), 1900);
    return () => clearTimeout(t);
  }, [paid, stage, last]);

  const add = (i: number, by: number) => setN(n.map((x, j) => (i === j ? Math.min(9, Math.max(0, x + by)) : x)));
  const again = () => { setPaid(0); setStage(0); setN(sampleMenu.map((_, i) => (i ? 0 : 1))); };

  return (
    <div className="order">
      <p className="order-top"><strong>{cafe || name || "Your cafe"}</strong><small>Table 4</small></p>
      {paid ? (
        <div className="track">
          <Cup level={(stage + 1) / orderStages.length} ready={stage === last} />
          <p role="status"><strong key={stage}>{orderStages[stage]}</strong><small>{rupees(paid)} paid by UPI</small></p>
          <button type="button" className="go" onClick={again}>Order again</button>
        </div>
      ) : (
        <>
          <ul className="lines">
            {sampleMenu.map((d, i) => (
              <li key={d.name}>
                <span>{d.name}<small>{rupees(d.price)}</small></span>
                <span className="step">
                  <button type="button" aria-label={`Less ${d.name}`} disabled={!n[i]} onClick={() => add(i, -1)}>−</button>
                  <b key={n[i]}>{n[i]}</b>
                  <button type="button" aria-label={`More ${d.name}`} onClick={() => add(i, 1)}>+</button>
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="go" disabled={!total} onClick={() => { setPaid(total); setStage(0); }}>{total ? `Order and pay ${rupees(total)}` : "Pick something"}</button>
        </>
      )}
    </div>
  );
}

function Cup({ level, ready }: { level: number; ready: boolean }) {
  return (
    <svg className={ready ? "cup ready" : "cup"} viewBox="0 0 120 120" aria-hidden="true">
      <path className="steam" d="M42 26c-6-7 6-10 0-18M60 26c-6-7 6-10 0-18M78 26c-6-7 6-10 0-18" />
      <clipPath id="cup-in"><path d="M24 38h72l-7 58a10 10 0 0 1-10 9H41a10 10 0 0 1-10-9z" /></clipPath>
      <g clipPath="url(#cup-in)"><rect width="120" height="120" fill="#eef0eb" /><rect className="coffee" y="38" width="120" height="70" style={{ transform: `translateY(${(1 - level) * 67}px)` }} /></g>
      <path className="handle" d="M94 52h6a14 14 0 0 1 0 28h-9" />
    </svg>
  );
}
