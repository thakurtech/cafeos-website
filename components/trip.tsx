"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { renderSVG } from "uqr";
import { trip } from "@/content/site";
import { Cup } from "./order-menu";

const dishes = [["cold", "Cold coffee", 150], ["bun", "Bun maska", 80], ["chai", "Masala chai", 60], ["toast", "Cheese toast", 160]] as const;
const n = trip.length;

/** One order from the table to the kitchen, the bill and back. Scrolling moves it on, and so do the four buttons. */
export function Trip() {
  const root = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [seen, setSeen] = useState(false), [origin, setOrigin] = useState("");
  useEffect(() => {
    const el = root.current!;
    let tick = 0;
    setOrigin(location.origin);
    const read = () => {
      tick = 0;
      const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      if (r.top > innerHeight || r.bottom < 0) return;
      bar.current?.style.setProperty("--p", p.toFixed(3)); // only the four lines need it, so only they are restyled
      setAt(Math.min(n - 1, Math.floor(p * n)));
      if (r.top < innerHeight * 0.45) setSeen(true);
    };
    const on = () => { tick ||= requestAnimationFrame(read); };
    read(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(tick); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  const go = (i: number) => { const el = root.current!; scrollTo({ top: el.offsetTop + ((i + 0.5) / n) * (el.offsetHeight - innerHeight) }); };
  return (
    <section className={seen ? "trip seen" : "trip"} id="features" ref={root} data-at={at} aria-labelledby="t-trip">
      <div className="tp-stage">
        <div className="wrap tp-in">
          <div className="tp-text">
            <h2 className="sr" id="t-trip">Follow one order</h2>
            <ol>{trip.map((t, i) => <li key={t.short} className={i === at ? "on" : i < at ? "past" : ""}><h3>{t.title}</h3><p className="lead">{t.text}</p></li>)}</ol>
            <div className="tp-steps" ref={bar} role="group" aria-label="Follow the order">{trip.map((t, i) => <button type="button" key={t.short} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} style={{ "--i": i } as CSSProperties}><i aria-hidden="true" />{t.short}</button>)}</div>
            <a className="btn tp-try" href="/table" target="_blank" rel="noopener">Order as a guest</a>
          </div>
          <div className="tp-scene" aria-hidden="true">
            <img className="tp-who tp-guest" src="/photos/guest.webp" width={757} height={1010} alt="" loading="lazy" />
            <img className="tp-who tp-barista" src="/photos/barista.webp" width={592} height={1017} alt="" loading="lazy" />
            <div className="tp-phone">
              <div className="tp-screen s-menu">
                <p className="tp-top"><b>Your cafe</b><span>Table 4</span></p>
                <ul>{dishes.map(([id, name, price], i) => <li key={id} className={i < 2 ? "gets" : ""} style={{ "--d": `${0.1 + i * 0.22}s` } as CSSProperties}><img src={`/food/${id}.webp`} width={360} height={360} alt="" loading="lazy" /><i><s>+</s>{i < 2 && <em>1</em>}</i><b>{name}</b><small>₹{price}</small></li>)}</ul>
                <p className="tp-bar"><span><img src="/food/cold.webp" alt="" loading="lazy" /><img src="/food/bun.webp" alt="" loading="lazy" /></span>2 items<b>₹230</b></p>
              </div>
              <div className="tp-screen s-made"><Cup level={at < 1 ? 0.1 : at === 1 ? 0.7 : 1} ready={at > 1} /><b>Being made for you</b><small>Order 24, Table 4</small></div>
              <div className="tp-screen s-paid"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" /><path d="m18 31 8 8 16-18" /></svg><b>₹230</b><small>Paid by UPI</small></div>
              <div className="tp-screen s-home">
                <p className="tp-hi">Good morning, Kabir.</p>
                <div className="tp-stamps"><b>Card full</b><small>A brownie is on us</small><span>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i === 5 ? "last" : ""}><svg viewBox="0 0 24 24"><path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2 2 0 0 1 0 4.5H16M8 3.5v2.5M12 3.5v2.5" /></svg></i>)}</span></div>
                <div className="tp-usual"><span><img src="/food/cold.webp" alt="" loading="lazy" /><img src="/food/bun.webp" alt="" loading="lazy" /></span><b>The usual?</b><small>Cold coffee, Bun maska</small><em>Order it again, ₹230</em></div>
              </div>
            </div>
            <div className="tp-qr">{origin && <span dangerouslySetInnerHTML={{ __html: renderSVG(`${origin}/table`, { border: 0 }) }} />}<b>Scan me</b></div>
            <div className="tp-ticket"><p><b>24</b><span>Table 4<small>Kabir</small></span><time>0 min</time></p><ul><li><b>1</b><span>Cold coffee<small>Less sugar</small></span></li><li><b>1</b><span>Bun maska</span></li></ul><em>Start</em></div>
            <div className="tp-bill"><p><b>Your cafe</b><small>Bill 24, Table 4</small></p><ul><li>Cold coffee<b>₹150</b></li><li>Bun maska<b>₹80</b></li></ul><p className="tp-total">Paid<b>₹230</b></p><small>Includes GST ₹10.95</small></div>
            <div className="tp-back"><i /><span><b>Kabir is back</b><small>Visit 6 at your cafe</small></span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
