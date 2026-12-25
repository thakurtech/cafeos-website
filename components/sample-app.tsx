"use client";

import { useRef, useState, type ReactNode } from "react";
import { features, screenGroups, screens, type ScreenId } from "@/content/site";
import { getPlan, rupees } from "@/lib/logic";

/* One shared sample cafe. An order placed on any screen changes all the others. */

type Item = { id: string; name: string; price: number; on: boolean; uses: Record<string, number> };
type Order = { no: number; from: string; guest: string; lines: Record<string, number>; total: number; stage: 0 | 1 | 2; paid: string };
type Guest = { name: string; visits: number; spent: number; quiet: number; points: number };
type Cart = Record<string, number>;

const startItems: Item[] = [
  { id: "cold", name: "Cold coffee", price: 150, on: true, uses: { Milk: 4, "Coffee beans": 3 } },
  { id: "filter", name: "Filter coffee", price: 90, on: true, uses: { Milk: 2, "Coffee beans": 3 } },
  { id: "chai", name: "Masala chai", price: 60, on: true, uses: { Milk: 2 } },
  { id: "toast", name: "Chilli cheese toast", price: 160, on: true, uses: { Bread: 6, Cheese: 8 } },
  { id: "bun", name: "Bun maska", price: 80, on: true, uses: { Bread: 4 } },
  { id: "cake", name: "Banana bread", price: 120, on: true, uses: { Bread: 1 } },
];
const startOrders: Order[] = [
  { no: 101, from: "Counter", guest: "Rohan", lines: { filter: 2 }, total: 180, stage: 2, paid: "Cash" },
  { no: 102, from: "Table 2", guest: "Meher", lines: { chai: 2, bun: 1 }, total: 200, stage: 1, paid: "UPI" },
  { no: 103, from: "Online", guest: "Aditi", lines: { toast: 1, cold: 1 }, total: 310, stage: 0, paid: "UPI" },
];
const startGuests: Guest[] = [
  { name: "Aditi", visits: 14, spent: 3920, quiet: 0, points: 180 },
  { name: "Rohan", visits: 11, spent: 2890, quiet: 0, points: 90 },
  { name: "Kabir", visits: 9, spent: 5480, quiet: 34, points: 240 },
  { name: "Meher", visits: 6, spent: 1760, quiet: 0, points: 60 },
];
const startStock: Record<string, number> = { Milk: 72, "Coffee beans": 58, Bread: 34, Cheese: 46 };
const stageNames = ["New", "Preparing", "Ready"];
const roles: Record<string, string> = {
  Manager: "All screens except outlets",
  Cashier: "Billing, orders and customers",
  Kitchen: "Kitchen and stock only",
};
const otherOutlets = [
  { name: "Hauz Khas", sales: 12480, orders: 46 },
  { name: "Indirapuram", sales: 6120, orders: 27 },
];

const add = (cart: Cart, id: string, by: number): Cart => ({ ...cart, [id]: Math.min(20, Math.max(0, (cart[id] ?? 0) + by)) });

export function SampleApp() {
  const [at, setAt] = useState<ScreenId>("tables");
  const [items, setItems] = useState(startItems);
  const [orders, setOrders] = useState(startOrders);
  const [guests, setGuests] = useState(startGuests);
  const [stock, setStock] = useState(startStock);
  const [rate, setRate] = useState(10);
  const [placed, setPlaced] = useState<Order | null>(null);
  const tabs = useRef<HTMLDivElement>(null);

  const screen = screens.find((s) => s.id === at)!;
  const feature = features.find((f) => f.name === screen.feature)!;
  const next = screens[(screens.indexOf(screen) + 1) % screens.length];
  const waiting = orders.filter((o) => o.stage < 2).length;

  const go = (id: ScreenId) => {
    setAt(id);
    const bar = tabs.current;
    const tab = bar?.querySelector<HTMLElement>(`[data-tab="${id}"]`);
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - 16, behavior: "smooth" });
  };

  const total = (cart: Cart) => items.reduce((n, i) => n + (i.on ? (cart[i.id] ?? 0) * i.price : 0), 0);

  const place = (from: string, guest: string, cart: Cart, paid: string) => {
    const lines = Object.fromEntries(items.filter((i) => i.on && cart[i.id]).map((i) => [i.id, cart[i.id]]));
    const sum = total(cart);
    const order: Order = { no: orders[orders.length - 1].no + 1, from, guest, lines, total: sum, stage: 0, paid };
    setOrders([...orders, order]);
    setStock((s) => {
      const left = { ...s };
      for (const i of items) for (const [k, v] of Object.entries(i.uses)) left[k] = Math.max(0, left[k] - v * (lines[i.id] ?? 0));
      return left;
    });
    setGuests((g) => g.map((x) => (x.name === guest ? { ...x, visits: x.visits + 1, spent: x.spent + sum, quiet: 0, points: x.points + Math.floor((sum * rate) / 100) } : x)));
    setPlaced(order);
  };

  const shared = { items, total, place };
  const body: Record<ScreenId, ReactNode> = {
    tables: <Ordering key="tables" {...shared} title="Table 4" note="Ordering as Aditi" from="Table 4" guest="Aditi" pay="UPI" />,
    online: <Online {...shared} />,
    billing: <Billing {...shared} />,
    kitchen: <Kitchen orders={orders} items={items} move={(no) => setOrders(orders.map((o) => (o.no === no ? { ...o, stage: Math.min(2, o.stage + 1) as Order["stage"] } : o)))} />,
    orders: <Orders orders={orders} />,
    customers: <Customers guests={guests} />,
    loyalty: <Loyalty guests={guests} rate={rate} setRate={setRate} redeem={(name) => setGuests(guests.map((g) => (g.name === name ? { ...g, points: g.points - 100 } : g)))} />,
    offers: <Offers guests={guests} />,
    menu: <Menu items={items} edit={(id, change) => setItems(items.map((i) => (i.id === id ? { ...i, ...change } : i)))} />,
    stock: <Stock stock={stock} fill={(k) => setStock({ ...stock, [k]: 100 })} />,
    staff: <Staff />,
    reports: <Reports orders={orders} items={items} />,
    outlets: <Outlets orders={orders} />,
  };

  return (
    <div className="wrap" id="product">
      <div className="app" role="region" aria-label="Sample CafeOS app">
        <div className="tabs" ref={tabs}>
          {screenGroups.map((g) => (
            <div className="tab-group" key={g.name} role="group" aria-label={g.name}>
              <p>{g.name}</p>
              {g.screens.map((s) => (
                <button type="button" key={s.id} data-tab={s.id} aria-current={at === s.id ? "page" : undefined} onClick={() => go(s.id)}>
                  {s.name}
                  {s.id === "kitchen" && waiting > 0 && <b aria-label={`${waiting} waiting`}>{waiting}</b>}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="about">
          <h2>{screen.name}</h2>
          <p>{screen.does}</p>
          <p className="why">{screen.benefit}</p>
          <p className="meta">
            In the {getPlan(feature.plan).name} plan{feature.status === "soon" && <>, <span>coming soon</span></>}
          </p>
          <button type="button" className="next" onClick={() => go(next.id)}>Next: {next.name}</button>
        </div>

        <div className="stage">
          <p className="try">{screen.tryIt}</p>
          <div className="screen">{body[at]}</div>
          <div className="ripple" role="status">
            {placed && (
              <>
                <p><b>Order {placed.no} placed, {rupees(placed.total)}.</b> See what it changed:</p>
                <div>
                  {(["kitchen", "stock", "loyalty", "reports"] as ScreenId[]).filter((id) => id !== at).map((id) => (
                    <button type="button" key={id} onClick={() => go(id)}>{screens.find((s) => s.id === id)!.name}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="app-note">A sample cafe with made-up names and numbers. Nothing here is charged or sent.</p>
    </div>
  );
}

type Shared = {
  items: Item[];
  total: (cart: Cart) => number;
  place: (from: string, guest: string, cart: Cart, paid: string) => void;
};

function Step({ n, name, change }: { n: ReactNode; name: string; change: (by: number) => void }) {
  return (
    <span className="step">
      <button type="button" aria-label={`Less: ${name}`} onClick={() => change(-1)}>−</button>
      <b>{n}</b>
      <button type="button" aria-label={`More: ${name}`} onClick={() => change(1)}>+</button>
    </span>
  );
}

function Pick<T extends string>({ label, options, value, set }: { label: string; options: readonly T[]; value: T; set: (v: T) => void }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map((o) => <button type="button" key={o} aria-pressed={o === value} onClick={() => set(o)}>{o}</button>)}
    </div>
  );
}

function Ordering({ items, total, place, title, note, from, guest, pay }: Shared & { title: string; note: string; from: string; guest: string; pay: string }) {
  const [cart, setCart] = useState<Cart>({ cold: 1 });
  const sum = total(cart);
  return (
    <div className="phone">
      <header><b>{title}</b><span>{note}</span></header>
      <ul>
        {items.slice(0, 5).map((i) => (
          <li className="line" key={i.id}>
            <span>{i.name}<small>{rupees(i.price)}</small></span>
            {!i.on ? <em>Sold out</em> : cart[i.id] ? (
              <Step n={cart[i.id]} name={i.name} change={(by) => setCart(add(cart, i.id, by))} />
            ) : (
              <button type="button" className="quiet" aria-label={`Add ${i.name}`} onClick={() => setCart(add(cart, i.id, 1))}>Add</button>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="go" disabled={!sum} onClick={() => { place(from, guest, cart, pay); setCart({}); }}>
        {sum ? `Place order, ${rupees(sum)}` : "Add an item to order"}
      </button>
    </div>
  );
}

function Online(p: Shared) {
  const [name, setName] = useState("");
  return (
    <div className="two">
      <label className="field">Your cafe&rsquo;s name
        <input value={name} maxLength={28} placeholder="Sunrise Cafe" autoComplete="off" onChange={(e) => setName(e.target.value)} />
        <small>This is how your page looks to a guest at home.</small>
      </label>
      <Ordering {...p} title={name.trim() || "Sunrise Cafe"} note="Order for pickup" from="Online" guest="Kabir" pay="UPI" />
    </div>
  );
}

const ways = ["UPI", "Cash", "Card"] as const;

function Billing({ items, total, place }: Shared) {
  const [cart, setCart] = useState<Cart>({ filter: 1, bun: 1 });
  const [way, setWay] = useState<(typeof ways)[number]>("UPI");
  const sum = total(cart);
  return (
    <div className="two bill-screen">
      <div className="tiles">
        {items.map((i) => (
          <button type="button" key={i.id} disabled={!i.on} onClick={() => setCart(add(cart, i.id, 1))}>
            {i.name}<small>{i.on ? rupees(i.price) : "Sold out"}</small>
          </button>
        ))}
      </div>
      <div>
        <ul>
          {items.filter((i) => i.on && cart[i.id]).map((i) => (
            <li className="line" key={i.id}>
              <span>{i.name}<small>{rupees(i.price * cart[i.id])}</small></span>
              <Step n={cart[i.id]} name={i.name} change={(by) => setCart(add(cart, i.id, by))} />
            </li>
          ))}
          {!sum && <li className="none">Tap an item to start a bill.</li>}
        </ul>
        <Pick label="Payment" options={ways} value={way} set={setWay} />
        <button type="button" className="go" disabled={!sum} onClick={() => { place("Counter", "Rohan", cart, way); setCart({}); }}>
          {sum ? `Charge ${rupees(sum)} by ${way === "UPI" ? "UPI" : way.toLowerCase()}` : "Charge"}
        </button>
      </div>
    </div>
  );
}

function Kitchen({ orders, items, move }: { orders: Order[]; items: Item[]; move: (no: number) => void }) {
  return (
    <div className="columns">
      {stageNames.map((name, stage) => {
        const here = orders.filter((o) => o.stage === stage);
        return (
          <section key={name}>
            <h3>{name} <span>{here.length}</span></h3>
            {here.slice(-3).map((o) => (
              <article key={o.no}>
                <p><b>{o.no}</b> {o.from}</p>
                <ul>{items.filter((i) => o.lines[i.id]).map((i) => <li key={i.id}>{o.lines[i.id]} {i.name}</li>)}</ul>
                {stage < 2 && <button type="button" className="quiet" onClick={() => move(o.no)}>{stage ? "Mark ready" : "Start"}</button>}
              </article>
            ))}
            {!here.length && <p className="none">Nothing here</p>}
          </section>
        );
      })}
    </div>
  );
}

function Orders({ orders }: { orders: Order[] }) {
  const [text, setText] = useState("");
  const want = text.trim().toLowerCase();
  const list = [...orders].reverse().filter((o) => `${o.no} ${o.from} ${o.guest} ${o.paid}`.toLowerCase().includes(want)).slice(0, 6);
  return (
    <>
      <label className="field">Find an order
        <input type="search" value={text} maxLength={30} placeholder="Table 2, 103, Aditi" autoComplete="off" onChange={(e) => setText(e.target.value)} />
      </label>
      <ul>
        {list.map((o) => (
          <li className="line" key={o.no}>
            <span>{o.no}, {o.from}<small>{o.guest}, {stageNames[o.stage].toLowerCase()}, {o.paid}</small></span>
            <b>{rupees(o.total)}</b>
          </li>
        ))}
        {!list.length && <li className="none">No order matches that.</li>}
      </ul>
    </>
  );
}

const sorts = ["Most visits", "Most spent", "Gone quiet"] as const;

function Customers({ guests }: { guests: Guest[] }) {
  const [by, setBy] = useState<(typeof sorts)[number]>("Most visits");
  const key = by === "Most visits" ? "visits" : by === "Most spent" ? "spent" : "quiet";
  return (
    <>
      <Pick label="Sort" options={sorts} value={by} set={setBy} />
      <ul>
        {[...guests].sort((a, b) => b[key] - a[key]).map((g) => (
          <li className="line" key={g.name}>
            <span>{g.name}<small>{g.visits} visits, {rupees(g.spent)} spent</small></span>
            <b className={g.quiet > 21 ? "warn" : ""}>{g.quiet ? `${g.quiet} days ago` : "Today"}</b>
          </li>
        ))}
      </ul>
    </>
  );
}

function Loyalty({ guests, rate, setRate, redeem }: { guests: Guest[]; rate: number; setRate: (n: number) => void; redeem: (name: string) => void }) {
  return (
    <>
      <div className="line first">
        <span>Points for every ₹100<small>A free coffee costs 100 points</small></span>
        <Step n={rate} name="points" change={(by) => setRate(Math.min(50, Math.max(1, rate + by)))} />
      </div>
      <ul>
        {guests.map((g) => (
          <li className="line" key={g.name}>
            <span>{g.name}<small>{g.points} points</small></span>
            <button type="button" className="quiet" disabled={g.points < 100} onClick={() => redeem(g.name)}>
              {g.points < 100 ? `${100 - g.points} to go` : "Give free coffee"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

const groups = ["Everyone", "Regulars", "Gone quiet"] as const;

function Offers({ guests }: { guests: Guest[] }) {
  const [who, setWho] = useState<(typeof groups)[number]>("Gone quiet");
  const [text, setText] = useState("We miss you! Your next cold coffee is ₹50 off this week.");
  const [sent, setSent] = useState("");
  const list = guests.filter((g) => who === "Everyone" || (who === "Regulars" ? g.visits >= 10 : g.quiet > 21));
  return (
    <div className="two">
      <div>
        <Pick label="Send to" options={groups} value={who} set={(v) => { setWho(v); setSent(""); }} />
        <label className="field">Message
          <textarea rows={3} maxLength={160} value={text} onChange={(e) => { setText(e.target.value); setSent(""); }} />
        </label>
        <button type="button" className="go" disabled={!list.length || !text.trim() || !!sent} onClick={() => setSent(`Sent to ${list.map((g) => g.name).join(", ")}`)}>
          {sent || (list.length ? `Send to ${list.length} guest${list.length > 1 ? "s" : ""}` : "Nobody in this group")}
        </button>
      </div>
      <div className="chat"><p>Hi {list[0]?.name ?? "there"}, {text || "…"}</p></div>
    </div>
  );
}

function Menu({ items, edit }: { items: Item[]; edit: (id: string, change: Partial<Item>) => void }) {
  return (
    <ul>
      {items.map((i) => (
        <li className="line" key={i.id}>
          <label className="toggle">
            <input type="checkbox" checked={i.on} onChange={(e) => edit(i.id, { on: e.target.checked })} />
            <span>{i.name}<small>{i.on ? "On sale" : "Sold out"}</small></span>
          </label>
          <Step n={rupees(i.price)} name={`${i.name} price`} change={(by) => edit(i.id, { price: Math.min(990, Math.max(10, i.price + by * 10)) })} />
        </li>
      ))}
    </ul>
  );
}

function Stock({ stock, fill }: { stock: Record<string, number>; fill: (k: string) => void }) {
  return (
    <ul>
      {Object.entries(stock).map(([k, v]) => (
        <li className="line" key={k}>
          <span>{k}<small className={v < 35 ? "warn" : ""}>{v}% left{v < 35 ? ", running low" : ""}</small>
            <i className="meter"><i style={{ width: `${v}%` }} className={v < 35 ? "low" : ""} /></i>
          </span>
          <button type="button" className="quiet" disabled={v === 100} aria-label={`Refill ${k}`} onClick={() => fill(k)}>{v === 100 ? "Full" : "Refill"}</button>
        </li>
      ))}
    </ul>
  );
}

function Staff() {
  const [team, setTeam] = useState([{ name: "Arjun", role: "Manager" }, { name: "Sana", role: "Cashier" }, { name: "Vikas", role: "Kitchen" }]);
  return (
    <ul>
      {team.map((t, n) => (
        <li className="line" key={t.name}>
          <span>{t.name}<small>Can open: {roles[t.role].toLowerCase()}</small></span>
          <select aria-label={`Role for ${t.name}`} value={t.role} onChange={(e) => setTeam(team.map((x, i) => (i === n ? { ...x, role: e.target.value } : x)))}>
            {Object.keys(roles).map((r) => <option key={r}>{r}</option>)}
          </select>
        </li>
      ))}
    </ul>
  );
}

function Reports({ orders, items }: { orders: Order[]; items: Item[] }) {
  const sales = orders.reduce((n, o) => n + o.total, 0);
  const sold = items.map((i) => ({ name: i.name, n: orders.reduce((s, o) => s + (o.lines[i.id] ?? 0), 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 4);
  return (
    <>
      <dl className="figures">
        <div><dt>Sales today</dt><dd>{rupees(sales)}</dd></div>
        <div><dt>Orders</dt><dd>{orders.length}</dd></div>
        <div><dt>Average bill</dt><dd>{rupees(sales / orders.length)}</dd></div>
      </dl>
      <h3>Best sellers</h3>
      <ul>
        {sold.map((s) => (
          <li className="line" key={s.name}>
            <span>{s.name}<i className="meter"><i style={{ width: `${(s.n / sold[0].n) * 100}%` }} /></i></span><b>{s.n}</b>
          </li>
        ))}
      </ul>
    </>
  );
}

function Outlets({ orders }: { orders: Order[] }) {
  const [open, setOpen] = useState("Sector 63");
  const all = [{ name: "Sector 63", sales: 8900 + orders.reduce((n, o) => n + o.total, 0), orders: 31 + orders.length }, ...otherOutlets];
  const most = Math.max(...all.map((o) => o.sales));
  const o = all.find((x) => x.name === open)!;
  return (
    <>
      <dl className="figures">
        <div><dt>{o.name}</dt><dd>{rupees(o.sales)}</dd></div>
        <div><dt>Orders</dt><dd>{o.orders}</dd></div>
        <div><dt>Average bill</dt><dd>{rupees(o.sales / o.orders)}</dd></div>
      </dl>
      <ul>
        {all.map((x) => (
          <li key={x.name}>
            <button type="button" className="line outlet" aria-pressed={open === x.name} onClick={() => setOpen(x.name)}>
              <span>{x.name}<i className="meter"><i style={{ width: `${(x.sales / most) * 100}%` }} /></i></span><b>{rupees(x.sales)}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
