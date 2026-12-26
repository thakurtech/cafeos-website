"use client";

import { useEffect, useRef, useState } from "react";
import { day, occasions } from "@/content/site";
import { kept, rupees, upfront } from "@/lib/logic";

/** The sky follows the hour. "Play the day" runs through it once. */
export function Day() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const now = day[at];
  const times = useRef<HTMLDivElement>(null);
  useEffect(() => { // keep the chosen hour in view in the sideways list, without moving the page
    const list = times.current, on = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (list && on && at) list.scrollTo({ left: on.offsetLeft - list.offsetLeft - (list.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);
  const last = day.length - 1;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (at === last ? setPlaying(false) : setAt(at + 1)), 2600);
    return () => clearTimeout(t);
  }, [playing, at, last]);
  return (
    <section className="band sky" data-hour={at}>
      <i className="sun" aria-hidden="true" />
      <div className="wrap">
        <h2>One day with CafeOS.</h2>
        <div className="day-times" ref={times} role="group" aria-label="Time of day">
          <button type="button" className="play" onClick={() => { if (!playing && at === last) setAt(0); setPlaying(!playing); }}>{playing ? "Pause" : "Play the day"}</button>
          {day.map((d, i) => <button type="button" key={d.time} aria-pressed={i === at} onClick={() => { setPlaying(false); setAt(i); }}>{d.time}</button>)}
        </div>
        <div className="day-now" aria-live="polite">
          <div>
            <p className="time">{now.time}</p>
            <h3>{now.title}</h3>
            <p className="lead">{now.text}</p>
          </div>
          <div className="card" key={at}><small>{now.card[0]}</small><strong>{now.card[1]}</strong></div>
        </div>
      </div>
    </section>
  );
}

const sliders = [
  { label: "Gift cards sold a month, ₹500 each", max: 100, step: 5 },
  { label: "Monthly passes sold, ₹999 each", max: 100, step: 5 },
  { label: "Orders that move from apps to you", max: 300, step: 10 },
];

export function Earnings() {
  const [v, setV] = useState([20, 15, 60]);
  return (
    <div className="wrap earn">
      <div>
        <h2>What could it bring in?</h2>
        <p className="lead">Set numbers that feel realistic for your cafe.</p>
        {sliders.map((s, i) => (
          <label className="slide" key={s.label}>
            <span>{s.label}</span><strong>{v[i]}</strong>
            <input type="range" min={0} max={s.max} step={s.step} value={v[i]} style={{ "--fill": `${(v[i] / s.max) * 100}%` } as React.CSSProperties} onChange={(e) => setV(v.map((x, j) => (i === j ? Number(e.target.value) : x)))} />
          </label>
        ))}
      </div>
      <div className="sum" aria-live="polite">
        <p>Collected in advance each month</p>
        <p className="big">{rupees(upfront(v[0], v[1]))}</p>
        <p>Commission you keep</p>
        <p className="big">{rupees(kept(v[2]))}</p>
        <small>An example, not a promise. Money collected in advance still has to be served as food and coffee. Commission is worked out at 25% of a ₹350 order.</small>
      </div>
    </div>
  );
}

export function Occasions() {
  const [at, setAt] = useState(4);
  const o = occasions[at];
  return (
    <div className="wrap">
      <h2>Always something to sell.</h2>
      <div className="occ">
        <div className="occ-list" role="group" aria-label="Occasion">
          {occasions.map((x, i) => <button type="button" key={x.name} aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}<small>{x.month}</small></button>)}
        </div>
        <div className="occ-card" aria-live="polite">
          <small>What to sell for {o.name}</small>
          <strong>{o.sell}</strong>
          <p className="bubble" key={at}>{o.message}</p>
        </div>
      </div>
    </div>
  );
}
