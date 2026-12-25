"use client";

import { Fragment, useState, type ComponentType } from "react";
import type { StoryId } from "@/content/site";
import { rupees } from "@/lib/logic";

const colours = [
  { name: "Pink", c: "#d51b5c", on: "#fff" },
  { name: "Green", c: "#1d6b45", on: "#fff" },
  { name: "Yellow", c: "#ffb81c", on: "#2a1410" },
  { name: "Brown", c: "#4a2a22", on: "#fff" },
];

function PageDemo() {
  const [name, setName] = useState("");
  const [colour, setColour] = useState(0);
  const { c, on } = colours[colour];
  return (
    <>
      <label className="name-field">
        Cafe name
        <input value={name} maxLength={32} placeholder="Your cafe" autoComplete="off" onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="swatches" role="group" aria-label="Page colour">
        {colours.map((x, i) => (
          <button type="button" key={x.name} aria-label={x.name} aria-pressed={i === colour} style={{ "--c": x.c } as React.CSSProperties} onClick={() => setColour(i)} />
        ))}
      </div>
      <div className="site" style={{ "--c": c, "--on": on } as React.CSSProperties}>
        <p className="site-head">{name.trim() || "Your cafe"}<small>Order here, pay us directly</small></p>
        <div className="row"><span>Cold coffee</span><b>₹150</b></div>
        <div className="row"><span>Chilli cheese toast</span><b>₹160</b></div>
      </div>
    </>
  );
}

const cells = "1110100111,1010010101,1110110111,0001011010,1101001101,0110110010,1001101100,1110010110,1010101011,1110110101".split(",");
const payWays = ["Pay by UPI", "Pay by card", "Pay at the counter"];

function PayDemo() {
  const [step, setStep] = useState<"scan" | "bill" | number>("scan");
  if (step === "scan")
    return (
      <button type="button" className="qr" onClick={() => setStep("bill")}>
        <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
          {cells.flatMap((r, y) => [...r].map((v, x) => (v === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#2a1410" /> : null)))}
        </svg>
        Table 7. Tap to scan
      </button>
    );
  if (step === "bill")
    return (
      <div role="status">
        <p className="sub" style={{ marginTop: 0 }}>Table 7, your order</p>
        <div className="row"><span>2 Masala chai</span><b>₹120</b></div>
        <div className="row"><span>1 Bun maska</span><b>₹80</b></div>
        <p className="sum"><span>Total</span><span>₹200</span></p>
        <div className="pay-options">
          {payWays.map((w, i) => <button type="button" className="mini-btn" key={w} onClick={() => setStep(i)}>{w}</button>)}
        </div>
      </div>
    );
  return (
    <div className="done" role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#c3e6b0" /><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#2a1410" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <b>{step === 2 ? "Order sent to the kitchen" : "₹200 paid, order sent"}</b>
      <span>{step === 2 ? "The bill waits at the counter as unpaid." : "Nobody had to bring a menu or a bill."}</span>
      <button type="button" className="mini-btn" onClick={() => setStep("scan")}>Scan again</button>
    </div>
  );
}

const stages = [
  { name: "New", next: "Start making", guest: "We've got your order" },
  { name: "Making", next: "Mark ready", guest: "Your food is being made" },
  { name: "Ready", next: "Show the next order", guest: "Your order is ready" },
];

function KitchenDemo() {
  const [n, setN] = useState(0);
  const at = n % 3;
  return (
    <>
      <div className="kot">
        <b>Order {24 + Math.floor(n / 3)}, Table 3</b>
        <p>1 Chilli cheese toast, extra spicy<br />2 Cold coffee, less sugar</p>
        <button type="button" className="mini-btn wide" onClick={() => setN(n + 1)}>{stages[at].next}</button>
      </div>
      <ul className="steps">
        {stages.map((s, i) => <li key={s.name} className={i <= at ? "on" : ""}>{s.name}</li>)}
      </ul>
      <div className="guest" role="status">On the guest&rsquo;s phone<b>{stages[at].guest}</b></div>
    </>
  );
}

function MenuDemo() {
  const [items, setItems] = useState([
    { name: "Cold coffee", price: 150, on: true },
    { name: "Banana bread", price: 120, on: true },
  ]);
  const edit = (i: number, change: Partial<(typeof items)[number]>) =>
    setItems(items.map((x, j) => (i === j ? { ...x, ...change } : x)));
  return (
    <>
      <p className="sub" style={{ marginTop: 0 }}>You change it here</p>
      {items.map((x, i) => (
        <div className="row" key={x.name} style={{ flexWrap: "wrap" }}>
          <label className="switch" style={{ margin: 0 }}>
            <input type="checkbox" checked={x.on} onChange={(e) => edit(i, { on: e.target.checked })} />
            <span>{x.name}</span>
          </label>
          <span className="count">
            <button type="button" aria-label={`Lower the price of ${x.name}`} disabled={x.price <= 10} onClick={() => edit(i, { price: x.price - 10 })}>−</button>
            <b>{rupees(x.price)}</b>
            <button type="button" aria-label={`Raise the price of ${x.name}`} disabled={x.price >= 990} onClick={() => edit(i, { price: x.price + 10 })}>+</button>
          </span>
        </div>
      ))}
      <div className="guest" aria-live="polite">
        Guests see this
        {items.map((x) => (
          <div className="row" key={x.name}><span className={x.on ? "" : "off"}>{x.name}</span><b>{x.on ? rupees(x.price) : "Sold out"}</b></div>
        ))}
      </div>
    </>
  );
}

const guests = [
  { name: "Aditi", visits: 14, spent: 3920, last: 2 },
  { name: "Kabir", visits: 9, spent: 5480, last: 34 },
  { name: "Meher", visits: 6, spent: 1760, last: 5 },
  { name: "Rohan", visits: 11, spent: 2890, last: 1 },
];
const sorts = [
  { id: "visits", label: "Most visits" },
  { id: "spent", label: "Most spent" },
  { id: "last", label: "Gone quiet" },
] as const;

function CustomersDemo() {
  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("visits");
  const [open, setOpen] = useState("");
  return (
    <>
      <div className="chips" role="group" aria-label="Sort guests">
        {sorts.map((s) => <button type="button" key={s.id} aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}
      </div>
      {[...guests].sort((a, b) => b[sort] - a[sort]).map((g) => (
        <Fragment key={g.name}>
          <button type="button" className="row cust" aria-expanded={open === g.name} onClick={() => setOpen(open === g.name ? "" : g.name)}>
            <span>{g.name}</span>
            <b>{sort === "visits" ? `${g.visits} visits` : sort === "spent" ? rupees(g.spent) : `${g.last} day${g.last > 1 ? "s" : ""} ago`}</b>
          </button>
          {open === g.name && (
            <p className="cust-more">
              {g.visits} visits, {rupees(g.spent)} spent.{" "}
              {g.last > 30 ? "Hasn't been in for a month. Worth a message." : `Last here ${g.last} day${g.last > 1 ? "s" : ""} ago.`}
            </p>
          )}
        </Fragment>
      ))}
    </>
  );
}

const today = [
  { no: 58, from: "Table 4", online: false, total: 410, time: "6:12 pm" },
  { no: 57, from: "Online", online: true, total: 310, time: "6:05 pm" },
  { no: 56, from: "Table 2", online: false, total: 200, time: "5:58 pm" },
  { no: 55, from: "Online", online: true, total: 460, time: "5:51 pm" },
];
const sources = ["All", "Table", "Online"] as const;

function SalesDemo() {
  const [source, setSource] = useState<(typeof sources)[number]>("All");
  const shown = today.filter((o) => source === "All" || o.online === (source === "Online"));
  return (
    <>
      <p className="sub" style={{ margin: 0 }}>Today so far</p>
      <p className="big">₹14,830</p>
      <p>from 58 orders</p>
      <div className="chips" role="group" aria-label="Show orders from" style={{ marginTop: "1.1rem" }}>
        {sources.map((s) => (
          <button type="button" key={s} aria-pressed={source === s} onClick={() => setSource(s)}>{s === "All" ? "Latest" : s}</button>
        ))}
      </div>
      <div aria-live="polite">
        {shown.map((o) => (
          <div className="row" key={o.no}><span>Order {o.no}, {o.from}<small>{o.time}</small></span><b>{rupees(o.total)}</b></div>
        ))}
      </div>
    </>
  );
}

const demos: Record<StoryId, ComponentType> = {
  page: PageDemo,
  pay: PayDemo,
  kitchen: KitchenDemo,
  menu: MenuDemo,
  customers: CustomersDemo,
  sales: SalesDemo,
};

export function TourDemo({ id }: { id: StoryId }) {
  const Demo = demos[id];
  return <Demo />;
}
