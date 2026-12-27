import Link from "next/link";
import { ContactBar } from "@/components/contact-bar";
import { Day, Earnings } from "@/components/sell";
import { Drag } from "@/components/drag";
import { FeatureCards } from "@/components/feature-cards";
import { Film } from "@/components/film";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SignUp } from "@/components/sign-up";
import { FREE_MONTHS, compare, extras, features, founder, promises, questions, steps, verdict } from "@/content/site";
import { Pocket } from "@/components/pocket";
import { Icon } from "@/components/icon";
import { Sites } from "@/components/sites";
import { Trip } from "@/components/trip";
import { Plans } from "@/components/plans";
import { whatsapp } from "@/lib/logic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <h1>Your cafe.<br />Your customers.</h1>
          <div className="hero-stage">
            <img className="owner" src="/photos/owner.webp" width={603} height={1017} alt="A cafe owner in an apron holding a coffee and her phone" fetchPriority="high" />
            <Drag className="h1c"><small>Table 4 ordered by QR</small><strong>₹410 paid</strong></Drag>
            <Drag className="h2c hot"><small>Diwali gift card</small><strong>₹500</strong></Drag>
            <Drag className="h3c"><small>WhatsApp to Kabir</small><p className="bubble">We miss you! Your next coffee is on us.</p></Drag>
            <Drag className="h4c"><small>Aditi&rsquo;s monthly coffee pass</small><strong>7 of 10 used</strong><Cups used={7} /></Drag>
          </div>
          <div className="hero-copy">
            <p><b>The billing and ordering system for cafes.</b> With gift cards, coffee passes and WhatsApp offers that bring guests back.</p>
            <div className="row">
              <a className="btn" href="/start">Get CafeOS</a>
              <a className="btn line" href="/table" target="_blank" rel="noopener">Order as a guest</a>
            </div>
          </div>
        </section>

        <Trip />

        <Film />

        <Sites />

        <Pocket />

        <div className="feats">
          {features.map((f) => (
            <section className={`feat feat-${f.id}`} key={f.id} aria-labelledby={`t-${f.id}`}>
              <div className="wrap feat-in">
                <div className="feat-text">
                  <p className="name">{f.name}</p>
                  <h2 id={`t-${f.id}`}>{f.title}</h2>
                  <p className="lead">{f.text}</p>
                </div>
                <FeatureCards id={f.id} />
              </div>
            </section>
          ))}
        </div>

        <Day />
        <section className="band white"><Earnings /></section>

        <section className="band">
          <div className="wrap">
            <h2>And the everyday things.</h2>
            <dl className="extras">
              {extras.map((e) => <div key={e.name} data-turn=""><Icon name={e.icon} puck once /><dt>{e.name}</dt><dd>{e.text}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="band white" id="compare">
          <div className="wrap">
            <h2>CafeOS or a usual POS?</h2>
            <table className="compare">
              <thead><tr><th scope="col"><span className="sr">What you need</span></th><th scope="col">A usual POS</th><th scope="col">CafeOS</th></tr></thead>
              <tbody>{compare.map((c) => <tr key={c.what}><th scope="row">{c.what}</th><td data-for="A usual POS">{c.pos}</td><td data-for="CafeOS">{c.us}</td></tr>)}</tbody>
            </table>
            <p className="verdict">{verdict}</p>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2>We build it for your cafe.</h2>
            <ol className="steps">
              {steps.map((s, i) => <li key={s.name}><b>{i + 1}</b><h3>{s.name}</h3><p>{s.text}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="founder-band" aria-labelledby="t-founder">
          <div className="wrap founder">
            <div className="founder-photo"><img src="/photos/founder.webp" width={1000} height={993} alt="Sumit, founder of CafeOS, smiling in a navy suit" loading="lazy" /></div>
            <div>
              <h2 id="t-founder">{founder.title}</h2>
              {founder.text.map((t) => <p className="lead" key={t}>{t}</p>)}
              <p className="founder-role">{founder.name}, founder of CafeOS</p>
              <div className="row">
                <a className="btn" href="/start">Get CafeOS</a>
                <a className="btn line" href={whatsapp("Hi Sumit, I have a question about CafeOS.")} target="_blank" rel="noopener">Ask me on WhatsApp</a>
              </div>
            </div>
          </div>
        </section>

        <section className="band white" id="plans">
          <div className="wrap">
            <h2>Pay for {12 - FREE_MONTHS} months. Get 12.</h2>
            <Plans />
            <dl className="promises">
              {promises.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}
            </dl>
            <p className="note"><Link href="/refunds">Read the refund policy</Link></p>
          </div>
        </section>

        <section className="band green" id="signup">
          <div className="wrap"><SignUp /></div>
        </section>

        <section className="band white" id="questions">
          <div className="wrap faq">
            <h2>Good questions.</h2>
            <div>
              {questions.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}

function Cups({ used }: { used: number }) {
  return <span className="cups" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < used ? "on" : ""} />)}</span>;
}
