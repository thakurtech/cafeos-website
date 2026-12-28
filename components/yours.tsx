import { Sign } from "./tour-stage";

/** The end of the homepage: an empty sign waiting for the visitor's name. The button opens the guided demo (app/start). */
export function Yours() {
  return (
    <div className="yours-in" style={{ "--main": "#d2400d", "--deep": "#a93209" } as React.CSSProperties}>
      <Sign cafe={{ name: "", color: "orange", look: "bold", kind: "coffee" }} />
      <div className="yours-say"><h2 id="t-yours">See your name on it.</h2><p>Type your cafe&rsquo;s name. Anna puts it on the website, the kitchen screen and the bills, and shows you all of it working.</p><div className="row"><a className="btn" href="/start">Try it with your cafe</a><a className="btn line" href="/contact">Just call me</a></div></div>
    </div>
  );
}
