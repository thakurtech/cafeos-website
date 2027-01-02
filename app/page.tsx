import Link from "next/link";
import "./home.css";
import { AnnaBar } from "@/components/anna-bar";
import { Back } from "@/components/back";
import { Big } from "@/components/big";
import { Film } from "@/components/film";
import { Guests } from "@/components/guests";
import { Logo } from "@/components/logo";
import { OrderLine } from "@/components/order-line";
import { Plans } from "@/components/plans";
import { Rest } from "@/components/rest";
import { Sites } from "@/components/sites";
import { Today } from "@/components/today";
import { compare, founder, questions, site, steps, verdict } from "@/content/site";
import { whatsapp } from "@/lib/logic";

/** Posters, one under the other. Each has one colour, one line in big letters and one thing to use. The look is in home.css. */
export default function Home() {
  return (
    <div className="hp">
      <header className="hp-top">
        <Link href="/"><Logo /></Link>
        <nav aria-label="Main"><a href="#features">Features</a><a href="#plans">Prices</a><a href={whatsapp("Hi CafeOS, I'd like to know more.")} target="_blank" rel="noopener">WhatsApp</a></nav>
      </header>
      <main id="main">
        <OrderLine />
        <Guests />
        <Today />
        <Film />
        <Sites />
        <Back />
        <Rest />

        <Plans />

        <section className="po po-ask" id="questions" data-say="questions" aria-labelledby="t-ask">
          <Big id="t-ask" lines={["Good questions."]} />
          <div>
            <details id="compare"><summary>How is it different from a usual POS?</summary>
              <div className="ps">
                <p className="ps-head" aria-hidden="true"><span>A usual POS</span><span>CafeOS</span></p>
                {compare.map((c) => <div key={c.what}><h3>{c.what}</h3><p><span className="sr">A usual POS: </span>{c.pos}</p><p><span className="sr">CafeOS: </span>{c.us}</p></div>)}
              </div>
              <p>{verdict}</p>
            </details>
            {questions.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}
          </div>
        </section>

        <section className="po po-sumit" id="signup" data-say="founder" aria-labelledby="t-founder">
          <div className="sm-photo"><img src="/photos/founder.webp" width={1000} height={993} alt="Sumit, founder of CafeOS, smiling in a navy suit" loading="lazy" /></div>
          <div className="sm-say">
            <Big id="t-founder" lines={["Hi, I'm Sumit."]} />
            {founder.text.map((t) => <p key={t}>{t}</p>)}
            <ol>{steps.map((s) => <li key={s.name}><b>{s.name}.</b> {s.text}</li>)}</ol>
            <p className="sm-do"><Link href="/start">Show me my cafe</Link><a href={whatsapp("Hi Sumit, I have a question about CafeOS.")} target="_blank" rel="noopener">Ask me on WhatsApp</a><a href={`tel:+${site.phone}`}>Call {site.phoneDisplay}</a></p>
          </div>
          <footer><nav aria-label="Footer"><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refunds">Refunds</Link><Link href="/table" target="_blank">Order as a guest</Link></nav><small>Made in India for Indian cafes. People, names and numbers in the examples are samples.</small></footer>
        </section>
      </main>
      <AnnaBar />
    </div>
  );
}
