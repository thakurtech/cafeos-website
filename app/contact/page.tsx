import type { Metadata } from "next";
import { Big } from "@/components/big";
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
        <section className="pt">
          <Big as="h1" lines={["Talk to us."]} />
          <div className="reach">
            <a className="hot" href={whatsapp("Hi CafeOS, I have a question.")} target="_blank" rel="noopener"><b>WhatsApp</b><span>{site.phoneDisplay}</span></a>
            <a href={`tel:+${site.phone}`}><b>Call</b><span>{site.phoneDisplay}</span></a>
          </div>
        </section>
        <section className="band green">
          <div className="wrap"><SignUp /></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
