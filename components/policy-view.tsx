import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { updated, type Policy } from "@/content/legal";

export function PolicyView({ policy: p }: { policy: Policy }) {
  return (
    <>
      <Header />
      <main id="main" className="wrap policy">
        <h1>{p.title}</h1>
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
      </main>
      <Footer />
    </>
  );
}
