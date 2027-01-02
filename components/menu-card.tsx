"use client";

import { useState } from "react";
import { card } from "@/content/site";
import { fx } from "@/lib/sound";

/** Everything CafeOS does, printed like a cafe's menu. The plan stands where the price would be. All of it is in the page for people who search or listen; the words only choose which part shows. */
export function MenuCard() {
  const [at, setAt] = useState(0);
  return (
    <div className="mc">
      <div className="words" role="tablist" aria-label="Parts of CafeOS">{card.map((c, i) => <button type="button" key={c.id} role="tab" id={`mc-${c.id}`} aria-controls={`mp-${c.id}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => { fx("flip", i); setAt(i); }} onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!by) return; const to = (at + by + card.length) % card.length; setAt(to); document.getElementById(`mc-${card[to].id}`)?.focus(); }}>{c.name}</button>)}</div>
      <div className="paper torn">{card.map((c, i) => <div key={c.id} role="tabpanel" id={`mp-${c.id}`} aria-labelledby={`mc-${c.id}`} hidden={i !== at}><h3>{c.name}</h3><dl>{c.items.map(([name, text, plan]) => <div key={name}><dt><span>{name}</span><i aria-hidden="true" /><small>{plan}</small></dt><dd>{text}</dd></div>)}</dl></div>)}</div>
    </div>
  );
}
