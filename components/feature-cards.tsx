"use client";

import { useState, type ReactNode } from "react";
import type { FeatureId } from "@/content/site";
import { kept, rupees } from "@/lib/logic";

/* Each feature has a photo and one small card that visitors can use. Names and numbers are samples. */

function Pick<T extends string>({ label, options, value, set }: { label: string; options: readonly T[]; value: T; set: (v: T) => void }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map((o) => <button type="button" key={o} aria-pressed={o === value} onClick={() => set(o)}>{o}</button>)}
    </div>
  );
}

function Photo({ name, w, h, alt }: { name: string; w: number; h: number; alt: string }) {
  return <img className="photo" src={`/photos/${name}.webp`} width={w} height={h} alt={alt} loading="lazy" />;
}

function Billing() {
  const [step, setStep] = useState(0);
  return (
    <>
      <Photo name="barista" w={592} h={1017} alt="A barista handing over a toast and a coffee" />
      <div className="card main">
        <small>Counter bill</small>
        <ul className="lines"><li>Cold coffee<b>₹150</b></li><li>Chilli cheese toast<b>₹160</b></li></ul>
        <button type="button" className="go" disabled={step > 0} onClick={() => setStep(1)}>{step ? "₹310 paid" : "Charge ₹310"}</button>
      </div>
      <div className={"card side"} role="status">
        <small>Kitchen</small>
        <strong>{step === 0 ? "No new orders" : step === 1 ? "New: order 24" : "Order 24 is ready"}</strong>
        {step === 1 && <button type="button" className="mini" onClick={() => setStep(2)}>Mark ready</button>}
        {step === 2 && <button type="button" className="mini" onClick={() => setStep(0)}>Next bill</button>}
      </div>
    </>
  );
}

const dishes = [{ name: "Cold coffee", price: 150 }, { name: "Masala chai", price: 60 }, { name: "Bun maska", price: 80 }];

function Qr() {
  const [n, setN] = useState([1, 0, 0]);
  const [sent, setSent] = useState(0);
  const total = dishes.reduce((s, d, i) => s + d.price * n[i], 0);
  const add = (i: number, by: number) => { setSent(0); setN(n.map((x, j) => (i === j ? Math.min(9, Math.max(0, x + by)) : x))); };
  return (
    <>
      <Photo name="guest" w={757} h={1010} alt="A guest scanning the code on his table" />
      <div className="card main">
        <small>Table 4</small>
        <ul className="lines">
          {dishes.map((d, i) => (
            <li key={d.name}>
              <span>{d.name}<small>{rupees(d.price)}</small></span>
              <span className="step">
                <button type="button" aria-label={`Less ${d.name}`} disabled={!n[i]} onClick={() => add(i, -1)}>−</button>
                <b>{n[i]}</b>
                <button type="button" aria-label={`More ${d.name}`} onClick={() => add(i, 1)}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="go" disabled={!total} onClick={() => { setSent(total); setN([0, 0, 0]); }}>{total ? `Order and pay ${rupees(total)}` : "Pick something"}</button>
      </div>
      <div className={`card side ${sent ? "float hot" : "wait"}`} role="status">
        <small>{sent ? "Paid by UPI" : "Your order"}</small>
        <strong>{sent ? `${rupees(sent)}, in the kitchen` : "Tap order to send it"}</strong>
      </div>
    </>
  );
}

function Online() {
  const [orders, setOrders] = useState(60);
  return (
    <>
      <Photo name="takeaway" w={728} h={993} alt="A takeaway bag with a croissant, an iced coffee and a hot cup" />
      <div className="card main">
        <label className="slide">
          <small>Orders a month that come direct</small>
          <strong>{orders}</strong>
          <input type="range" min={10} max={300} step={10} value={orders} style={{ "--fill": `${((orders - 10) / 290) * 100}%` } as React.CSSProperties} onChange={(e) => setOrders(Number(e.target.value))} />
        </label>
        <small>Commission you keep</small>
        <p className="big" aria-live="polite">{rupees(kept(orders))}</p>
        <small>At ₹350 an order and 25% commission, before delivery and payment fees</small>
      </div>
      <div className="card side float"><small>Pickup from your page</small><strong>₹460 paid</strong></div>
    </>
  );
}

const occasions = ["Diwali", "Birthday", "New Year"] as const;
const amounts = ["₹500", "₹1,000", "₹2,000"] as const;

function Gift() {
  const [occasion, setOccasion] = useState<(typeof occasions)[number]>("Diwali");
  const [amount, setAmount] = useState<(typeof amounts)[number]>("₹500");
  return (
    <>
      <Photo name="gift" w={743} h={1010} alt="A woman laughing as she holds a wrapped gift" />
      <div className="card main">
        <Pick label="Occasion" options={occasions} value={occasion} set={setOccasion} />
        <Pick label="Amount" options={amounts} value={amount} set={setAmount} />
        <p>Guests pick, pay and send it on WhatsApp.</p>
      </div>
      <div className="card side float hot giftcard" aria-live="polite"><small>{occasion} gift card</small><strong>{amount}</strong></div>
    </>
  );
}

function Pass() {
  const [used, setUsed] = useState(7);
  const full = used === 10;
  return (
    <div className="pass">
      <small>Aditi&rsquo;s monthly coffee pass</small>
      <p className="big" aria-live="polite">{full ? "All used" : `${10 - used} left`}</p>
      <div className="cups">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < used ? "on" : ""} />)}</div>
      <button type="button" className="go" onClick={() => setUsed(full ? 0 : used + 1)}>{full ? "Renew for ₹999" : "Serve a coffee"}</button>
    </div>
  );
}

const groups = ["Gone quiet", "Regulars", "Birthday today"] as const;
const messages: Record<(typeof groups)[number], [string, string]> = {
  "Gone quiet": ["Kabir", "We miss you, Kabir! Your next coffee is on us this week."],
  Regulars: ["Aditi", "Aditi, you get first pick of our new winter menu. Table for two on Saturday?"],
  "Birthday today": ["Meher", "Happy birthday, Meher! Come by for a slice of cake, our treat."],
};

function Whatsapp() {
  const [who, setWho] = useState<(typeof groups)[number]>("Gone quiet");
  const [sent, setSent] = useState(false);
  const [name, text] = messages[who];
  return (
    <div className="chat">
      <div className="chat-pick"><Pick label="Send to" options={groups} value={who} set={(v) => { setWho(v); setSent(false); }} /></div>
      <div className="thread">
        <small>To {name}</small>
        <p className="bubble" key={who}>{text}</p>
        {sent && <p className="bubble reply">See you tomorrow!</p>}
      </div>
      <button type="button" className="go" disabled={sent} onClick={() => setSent(true)}>{sent ? "Sent" : "Send"}</button>
    </div>
  );
}

function Bulk() {
  const [meals, setMeals] = useState(40);
  return (
    <>
      <Photo name="lunch" w={1001} h={754} alt="Stacked lunch boxes beside a tray of coffees" />
      <div className="card main">
        <label className="slide">
          <small>Friday, 1 pm, office lunch</small>
          <strong>{meals} meals</strong>
          <input type="range" min={10} max={150} step={5} value={meals} style={{ "--fill": `${((meals - 10) / 140) * 100}%` } as React.CSSProperties} onChange={(e) => setMeals(Number(e.target.value))} />
        </label>
        <small>One bill, at ₹120 a meal</small>
        <p className="big" aria-live="polite">{rupees(meals * 120)}</p>
      </div>
    </>
  );
}

const views: Record<FeatureId, () => ReactNode> = { billing: Billing, qr: Qr, online: Online, gift: Gift, pass: Pass, whatsapp: Whatsapp, bulk: Bulk };

export function FeatureCards({ id }: { id: FeatureId }) {
  const View = views[id];
  return <div className={`stage stage-${id}`}><View /></div>;
}
