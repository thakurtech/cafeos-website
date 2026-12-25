"use client";

import { useState } from "react";
import { rupees } from "@/lib/logic";

const menu = [
  { id: "filter", name: "Filter coffee", price: 90 },
  { id: "chai", name: "Masala chai", price: 60 },
  { id: "bun", name: "Bun maska", price: 80 },
  { id: "toast", name: "Chilli cheese toast", price: 160 },
  { id: "cold", name: "Cold coffee", price: 150 },
] as const;

type Cart = Record<string, number>;
type Ticket = { no: number; table: number; cart: Cart; total: number; done: boolean };

const totalOf = (cart: Cart) => menu.reduce((n, m) => n + (cart[m.id] ?? 0) * m.price, 0);
const first: Ticket = { no: 11, table: 2, cart: { chai: 2, bun: 1 }, total: 200, done: false };

export function LiveCafe() {
  const [cart, setCart] = useState<Cart>({ filter: 1 });
  const [tickets, setTickets] = useState<Ticket[]>([first]);
  const total = totalOf(cart);
  const mine = tickets.filter((t) => t.table === 4);
  const latest = mine[mine.length - 1];

  const change = (id: string, by: number) =>
    setCart((c) => ({ ...c, [id]: Math.min(9, Math.max(0, (c[id] ?? 0) + by)) }));

  const order = () => {
    if (!total) return;
    setTickets((t) => [...t, { no: t[t.length - 1].no + 1, table: 4, cart, total, done: false }]);
    setCart({});
  };

  const finish = (no: number) =>
    setTickets((t) => t.map((x) => (x.no === no ? { ...x, done: true } : x)));

  const open = tickets.filter((t) => !t.done).reverse();
  const sales = tickets.reduce((n, t) => n + t.total, 0);
  const sold = menu
    .map((m) => ({ name: m.name, n: tickets.reduce((s, t) => s + (t.cart[m.id] ?? 0), 0) }))
    .filter((m) => m.n)
    .sort((a, b) => b.n - a.n);
  const most = sold[0]?.n ?? 1;

  return (
    <div className="cafe" role="region" aria-label="Try CafeOS with a sample cafe">
      <div className="awning" aria-hidden="true" />
      <div className="wrap cafe-floor">
        <div className="station phone">
          <h2 className="station-name">Try it: order from Table 4</h2>
          <ul className="menu-list">
            {menu.map((m) => {
              const n = cart[m.id] ?? 0;
              return (
                <li key={m.id}>
                  <span className="grow">
                    {m.name}
                    <small>{rupees(m.price)}</small>
                  </span>
                  {n > 0 ? (
                    <span className="count">
                      <button type="button" onClick={() => change(m.id, -1)} aria-label={`Remove one ${m.name}`}>−</button>
                      <b>{n}</b>
                      <button type="button" onClick={() => change(m.id, 1)} aria-label={`Add one more ${m.name}`}>+</button>
                    </span>
                  ) : (
                    <button type="button" className="add" onClick={() => change(m.id, 1)} aria-label={`Add ${m.name}`}>Add</button>
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" className="btn btn-rani wide" onClick={order} disabled={!total}>
            {total ? `Place order for ${rupees(total)}` : "Add something to order"}
          </button>
          <p className="status" role="status">
            {latest
              ? latest.done
                ? `Order ${latest.no} is ready.`
                : `Order ${latest.no} is in the kitchen.`
              : "Place the order and watch the kitchen."}
          </p>
        </div>

        <div className="station pass">
          <h2 className="station-name">Kitchen screen</h2>
          <div className="rail">
            {open.map((t) => (
              <article className="slip" key={t.no}>
                <header>
                  <b>Order {t.no}</b>
                  <span>Table {t.table}</span>
                </header>
                <ul>
                  {menu.filter((m) => t.cart[m.id]).map((m) => (
                    <li key={m.id}><b>{t.cart[m.id]}</b> {m.name}</li>
                  ))}
                </ul>
                <button type="button" onClick={() => finish(t.no)}>Mark ready</button>
              </article>
            ))}
            {!open.length && <p className="empty">All caught up. Place an order from Table 4.</p>}
          </div>
        </div>

        <div className="station till">
          <h2 className="station-name">Your sales today</h2>
          <p className="big" key={sales}>{rupees(sales)}</p>
          <p className="till-sub">from {tickets.length} order{tickets.length > 1 ? "s" : ""}, {rupees(sales / tickets.length)} on average</p>
          <ul className="sold">
            {sold.map((m) => (
              <li key={m.name}>
                <span>{m.name}</span><b>{m.n}</b>
                <i style={{ width: `${(m.n / most) * 100}%` }} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="wrap cafe-note">This is a sample cafe. Tap anything, nothing is charged.</p>
    </div>
  );
}
