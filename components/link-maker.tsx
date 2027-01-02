"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { kinds, type Kind } from "@/content/tour";
import { looks, makeLink, paints, type Link } from "@/lib/tour";

/** Writes the link and the message that goes with it. The details sit after the #, which browsers keep to themselves. */
export function LinkMaker() {
  const [v, setV] = useState<Link>({ cafe: "", name: "", color: "orange", look: "bold", kind: "coffee", quiet: false }), [base, setBase] = useState(""), [did, setDid] = useState("");
  useEffect(() => setBase(location.origin), []); const put = (x: Partial<Link>) => { setV({ ...v, ...x }); setDid(""); }, p = paints[v.color], link = makeLink({ ...v, cafe: v.cafe.trim() || "Your Cafe", name: v.name.trim() }, base);
  const words = `Hi${v.name.trim() ? ` ${v.name.trim()}` : ""}, I put ${v.cafe.trim() || "your cafe"} on CafeOS so you can see it working. It opens in your browser and nothing is real money: ${link}`;
  const copy = async (what: string, text: string) => { try { await navigator.clipboard.writeText(text); setDid(what); } catch { prompt("Copy this", text); } };
  return (
    <>
      <div className="mk-sign"><p className="board" style={{ "--main": p.main, "--deep": p.deep, "--long": Math.max(7, v.cafe.trim().length) } as CSSProperties}><i /><i /><b className={v.cafe.trim() ? "on" : ""}>{v.cafe.trim() || "Your cafe"}</b></p></div>
      <form className="mk-form" onSubmit={(e) => e.preventDefault()}>
        <h1>A demo with their name on it.</h1>
        <label className="ask">Their cafe&rsquo;s name<input value={v.cafe} maxLength={32} onChange={(e) => put({ cafe: e.target.value })} /></label>
        <label className="ask">Their first name, if you know it<input value={v.name} maxLength={24} onChange={(e) => put({ name: e.target.value })} /></label>
        <div className="ask" role="group" aria-label="Kind of place">Kind of place<div className="choices">{(Object.keys(kinds) as Kind[]).map((k) => <button type="button" className="choice" key={k} aria-pressed={v.kind === k} onClick={() => put({ kind: k })}>{kinds[k].label}</button>)}</div></div>
        <div className="ask" role="group" aria-label="Colour">Colour<div className="choices">{Object.entries(paints).map(([k, c]) => <button type="button" className="choice" key={k} aria-pressed={v.color === k} onClick={() => put({ color: k })}><i style={{ background: c.main }} />{c.name}</button>)}</div></div>
        <div className="ask" role="group" aria-label="Design">Design<div className="choices">{Object.entries(looks).map(([k, n]) => <button type="button" className="choice" key={k} aria-pressed={v.look === k} onClick={() => put({ look: k })}>{n}</button>)}</div></div>
        <div className="ask" role="group" aria-label="Who will show it">Who will show it<div className="choices"><button type="button" className="choice" aria-pressed={!v.quiet} onClick={() => put({ quiet: false })}>Anna</button><button type="button" className="choice" aria-pressed={v.quiet} onClick={() => put({ quiet: true })}>Me, on a visit or call</button></div></div>
        <output className="mk-link">{link.replace(/^https?:\/\//, "")}</output>
        <div className="row">{v.quiet ? <a className="btn" href={link}>Open it</a> : <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(words)}`} target="_blank" rel="noopener">Send on WhatsApp</a>}<button type="button" className="btn line" onClick={() => void copy("link", link)}>{did === "link" ? "Copied" : "Copy the link"}</button>{!v.quiet && <a className="btn line" href={link} target="_blank" rel="noopener">Try it</a>}</div>
      </form>
    </>
  );
}
