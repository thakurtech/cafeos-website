import type { CSSProperties } from "react";
import { Big } from "@/components/big";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { updated, type Policy } from "@/content/legal";
import { lines } from "@/lib/letters";

export function PolicyView({ policy: p }: { policy: Policy }) {
  return (
    <>
      <Header />
      <main id="main">
        <div className="pt" style={{ "--g": "#14392d", "--head": "#f6b03c" } as CSSProperties}><Big as="h1" lines={lines(p.title)} /></div>
        <div className="wrap policy">
        <ul className="short">{p.short.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="policy-body">
          {p.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              <div>{s.p.map((t) => <p key={t}>{t}</p>)}</div>
            </section>
          ))}
        </div>
        <p className="note">Last updated {updated}.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
