import Link from "next/link";
import { CafeName, CafeProvider, HeroTitle, NameInput } from "@/components/cafe";
import { ContactBar } from "@/components/contact-bar";
import { Day, Earnings, Occasions } from "@/components/sell";
import { Drag } from "@/components/drag";
import { FeatureCards } from "@/components/feature-cards";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SignUp } from "@/components/sign-up";
import { extras, features, plans, promises, questions, site, steps } from "@/content/site";
import { planAction, rupees, whatsapp } from "@/lib/logic";

export default function Home() {
  return (
    <CafeProvider>
      <Header />
      <main id="main">
        <section className="hero">
          <HeroTitle />
          <div className="hero-stage">
            <img className="owner" src="/photos/owner.webp" width={603} height={1017} alt="A cafe owner in an apron holding a coffee and her phone" fetchPriority="high" />
            <Drag className="h1c"><small>Table 4 ordered by QR</small><strong>₹410 paid</strong></Drag>
            <Drag className="h2c hot"><small><CafeName or="Diwali" /> gift card</small><strong>₹500</strong></Drag>
            <Drag className="h3c"><small><CafeName or="WhatsApp" /> to Kabir</small><p className="bubble">We miss you! Your next coffee is on us.</p></Drag>
            <Drag className="h4c"><small>Aditi&rsquo;s monthly coffee pass</small><strong>7 of 10 used</strong><Cups used={7} /></Drag>
          </div>
          <div className="hero-copy">
            <p>Billing, QR ordering, gift cards and WhatsApp offers in one system, set up for your cafe.</p>
            <NameInput />
            <div className="row">
              <a className="btn" href="#signup">Get CafeOS</a>
              <a className="btn line" href={whatsapp("Hi CafeOS, I'd like to know more.")} target="_blank" rel="noopener">WhatsApp us</a>
            </div>
          </div>
        </section>

        <div id="features">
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
        <section className="band"><Occasions /></section>

        <section className="band white">
          <div className="wrap">
            <h2>And the everyday things.</h2>
            <dl className="extras">
              {extras.map((e) => <div key={e.name}><dt>{e.name}</dt><dd>{e.text}</dd></div>)}
            </dl>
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

        <section className="band white" id="plans">
          <div className="wrap">
            <h2>One price a month. No commission.</h2>
            <div className="plans">
              {plans.map((p) => {
                const go = planAction(p);
                return (
                  <article key={p.id}>
                    <h3>{p.name}</h3>
                    <p>{p.forWhom}</p>
                    <p className="price">{rupees(p.price)}<small> a month</small></p>
                    <ul>{p.includes.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
                    <a className={p.id === "growth" ? "btn" : "btn line"} href={go.href} target="_blank" rel="noopener">{go.label}<span className="sr"> on {p.name}</span></a>
                  </article>
                );
              })}
            </div>
            <p className="note">Price per outlet. Some features are still being finished, so we agree your start date and what is included before you pay.</p>
            <dl className="promises">
              {promises.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}
            </dl>
            <p className="note"><Link href="/refunds">Read the refund policy</Link></p>
          </div>
        </section>

        <section className="band green" id="signup">
          <div className="wrap signup">
            <div>
              <h2>Get it for <CafeName or="your cafe" />.</h2>
              <p className="lead">Leave your details and we&rsquo;ll show you CafeOS with your own menu.</p>
              <p className="lead"><a href={`tel:+${site.phone}`}>Or call {site.phoneDisplay}</a></p>
            </div>
            <SignUp />
          </div>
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
    </CafeProvider>
  );
}

function Cups({ used }: { used: number }) {
  return <span className="cups" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < used ? "on" : ""} />)}</span>;
}
