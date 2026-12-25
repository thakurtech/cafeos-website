import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SignUp } from "@/components/sign-up";
import { site } from "@/content/site";
import { whatsapp } from "@/lib/logic";

export const metadata: Metadata = { title: "Contact", description: "WhatsApp, call or sign up for CafeOS.", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="wrap policy">
          <h1>Talk to us.</h1>
          <div className="reach">
            <a className="hot" href={whatsapp("Hi CafeOS, I have a question.")} target="_blank" rel="noopener"><span>WhatsApp</span><strong>{site.phoneDisplay}</strong></a>
            <a href={`tel:+${site.phone}`}><span>Call</span><strong>{site.phoneDisplay}</strong></a>
          </div>
        </section>
        <section className="band green">
          <div className="wrap signup">
            <div><h2>Get it for your cafe.</h2><p className="lead">Leave your details and we&rsquo;ll show you CafeOS with your own menu.</p></div>
            <SignUp />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
