import { ContactBar } from "@/components/contact-bar";
import { DemoForm } from "@/components/demo-form";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Plans } from "@/components/plans";
import { Questions } from "@/components/questions";
import { SampleApp } from "@/components/sample-app";
import { Savings } from "@/components/savings";
import { site } from "@/content/site";
import { whatsapp } from "@/lib/logic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-copy">
            <h1>One system for your whole cafe</h1>
            <div>
              <p className="lead">
                Tables, kitchen, menu and customers, connected. Take one order below and see everything
                else update.
              </p>
              <div className="actions">
                <a className="btn btn-main" href="#demo">Book a demo</a>
                <a className="btn btn-line" href="#plans">See plans from ₹499</a>
              </div>
            </div>
          </div>
          <SampleApp />
        </section>

        <section className="band" id="savings">
          <Savings />
        </section>

        <section className="band ruled" id="plans">
          <Plans />
        </section>

        <section className="band tint" id="questions">
          <Questions />
        </section>

        <section className="band deep" id="demo">
          <div className="wrap split">
            <div>
              <h2>See it with your own menu</h2>
              <p className="lead">
                Tell us about your cafe and we&rsquo;ll show you CafeOS on a short call. Bring your menu and
                your doubts.
              </p>
              <div className="actions">
                <a className="btn btn-light" href={whatsapp("Hi CafeOS, I have a question about my cafe.")} target="_blank" rel="noopener">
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
