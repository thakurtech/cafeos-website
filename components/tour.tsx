import { stories } from "@/content/site";
import { TourDemo } from "./tour-demos";

const bands = ["pista", "paper-band", "haldi", "rani", "paper-band", "pista"];

export function Tour() {
  return (
    <div id="features">
      <div className="wrap tour-intro">
        <h2>What changes in your cafe</h2>
        <p className="lead">
          Six things you can use from day one, all in Starter. Each has a small demo to try. Names and numbers are samples.
        </p>
        <nav className="chips" aria-label="Main features">
          {stories.map((s) => <a key={s.id} href={`#${s.id}`}>{s.feature}</a>)}
        </nav>
      </div>
      {stories.map((s, i) => {
        return (
          <section className={`story ${bands[i % bands.length]}`} id={s.id} key={s.id}>
            <div className="wrap story-in">
              <div className="story-text">
                <p className="story-name">{s.feature}</p>
                <h3>{s.title}</h3>
                <p className="before">{s.before}</p>
                <ul className="benefits">
                  {s.benefits.map((b) => (
                    <li key={b}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6" /></svg>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="try-line">{s.tryIt}</p>
                <div className="mini"><TourDemo id={s.id} /></div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
