import { ContactBar } from "@/components/contact-bar";
import { DemoForm } from "@/components/demo-form";
import { FeatureMenu } from "@/components/feature-menu";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { LiveCafe } from "@/components/live-cafe";
import { Plans } from "@/components/plans";
import { Questions } from "@/components/questions";
import { Savings } from "@/components/savings";
import { Tour } from "@/components/tour";
import { site } from "@/content/site";
import { whatsapp } from "@/lib/logic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-copy">
            <h1>Run your whole cafe on one ticket</h1>
            <div className="hero-side">
              <p className="lead">
                Guests order from their table. The kitchen sees it straight away. You watch the day&rsquo;s
                sales add up.
              </p>
              <div className="actions">
                <a className="btn btn-ink" href="#demo">Book a demo</a>
                <a className="btn btn-line" href="#plans">See plans from ₹499</a>
              </div>
            </div>
          </div>
          <LiveCafe />
        </section>

        <Tour />

        <section className="band" id="savings">
          <Savings />
        </section>

        <section className="band pista" id="all-features">
          <FeatureMenu />
        </section>

        <section className="band" id="plans">
          <Plans />
        </section>

        <section className="band rani" id="questions">
          <Questions />
        </section>

        <section className="band ink" id="demo">
          <div className="wrap split">
            <div>
              <h2>See it with your own menu</h2>
              <p className="lead">
                Tell us about your cafe and we&rsquo;ll show you CafeOS on a short call. Bring your menu and
                your doubts.
              </p>
              <div className="actions">
                <a className="btn btn-paper" href={whatsapp("Hi CafeOS, I have a question about my cafe.")} target="_blank" rel="noopener">
                  WhatsApp us
                </a>
                <a className="btn btn-line" href={`tel:+${site.phone}`}>Call {site.phoneDisplay}</a>
              </div>
            </div>
            <DemoForm />
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
