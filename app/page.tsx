import Link from "next/link";
import { AnnaBar } from "@/components/anna-bar";
import { End } from "@/components/end";
import { Film } from "@/components/film";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MenuCard } from "@/components/menu-card";
import { Plans } from "@/components/plans";
import { Order } from "@/components/scenes";
import { Sites } from "@/components/sites";
import { FREE_MONTHS, compare, film, founder, plans, promises, questions, sites, verdict } from "@/content/site";
import { rupees, whatsapp } from "@/lib/logic";
import "./home.css";

export default function Home() {
  return (
    <div className="home">
      <Header />
      <main id="main">
        <section className="hero" data-say="">
          <div className="room counter" aria-hidden="true" />
          <div className="hero-say">
            <h1>Your cafe.<br />Your customers.</h1>
            <p>The billing and ordering system for cafes. Guests order from you, pay you and come back, and we take no commission.</p>
            <a className="btn" href="/start">See it with your cafe</a>
            <small>From {rupees(plans[0].price)} a month. <a href="#video">Watch it in 30 seconds</a></small>
          </div>
          <a className="phone" href="/start" aria-label="A guest's menu on a phone, with a cold coffee on it. Try it yourself."><i /></a>
          <img className="cup" src="/demo/cut/cappuccino.webp" width={420} height={346} alt="" />
        </section>

        <Order />

        <section className="sec" data-say="film" id="video" aria-labelledby="t-film"><div className="wrap side"><header><h2 id="t-film">{film.title}</h2><p className="lead">{film.text}</p></header><Film /></div></section>

        <section className="sec" data-say="sites" aria-labelledby="t-sites"><div className="wrap side"><header><h2 id="t-sites">{sites.title}</h2><p className="lead">{sites.text}</p></header><Sites /></div></section>

        <section className="sec" data-say="card" id="features" aria-labelledby="t-card"><div className="wrap"><h2 id="t-card">What&rsquo;s on the menu.</h2><MenuCard /></div></section>

        <section className="sec" data-say="compare" id="compare" aria-labelledby="t-compare"><div className="wrap"><h2 id="t-compare">CafeOS or a usual POS?</h2>
          <table className="vs"><thead><tr><td /><th scope="col">A usual POS</th><th scope="col">CafeOS</th></tr></thead><tbody>{compare.map((c) => <tr key={c.what}><th scope="row">{c.what}</th><td data-who="A usual POS">{c.pos}</td><td data-who="CafeOS">{c.us}</td></tr>)}</tbody></table>
          <p className="verdict">{verdict}</p></div></section>

        <section className="sec on-wood" data-say="plans" id="plans" aria-labelledby="t-plans"><div className="room counter" aria-hidden="true" /><div className="wrap"><h2 id="t-plans">Pay for {12 - FREE_MONTHS} months. Get 12.</h2><Plans /></div></section>

        <section className="sec" data-say="founder" aria-labelledby="t-founder"><div className="wrap who"><img src="/photos/founder.webp" width={1000} height={993} alt="Sumit, founder of CafeOS, smiling in a navy suit" loading="lazy" /><div><h2 id="t-founder">{founder.title}</h2>{founder.text.map((t) => <p className="lead" key={t}>{t}</p>)}
          <a className="btn line" href={whatsapp("Hi Sumit, I have a question about CafeOS.")} target="_blank" rel="noopener">Ask me on WhatsApp</a>
          <dl className="promises">{promises.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}</dl></div></div></section>

        <section className="sec" data-say="questions" id="questions" aria-labelledby="t-questions"><div className="wrap faq"><h2 id="t-questions">Good questions.</h2><div>{questions.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}<p className="note"><Link href="/refunds">Read the refund policy</Link></p></div></div></section>

        <End />
      </main>
      <Footer />
      <AnnaBar />
    </div>
  );
}
