"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { callTimes, needs, plans, replyTime, signUpSteps } from "@/content/site";
import { deal, rupees, type Pay, cleanPhone, isEmail, leadMessage, whatsapp, type Lead } from "@/lib/logic";
import { GoogleFill } from "./google-fill";
import { Cup } from "./order-menu";

/* One question at a time. The ticket beside it fills in, and is stamped when the details reach us.
   Leads go to Netlify Forms. Field names must match public/__forms.html. */

const empty: Lead = { name: "", email: "", cafe: "", area: "", needs: [], phone: "", time: callTimes[0].name, plan: "" };

function problems(step: number, v: Lead): Partial<Record<keyof Lead, string>> {
  const e: Partial<Record<keyof Lead, string>> = {};
  if (step === 0) {
    if (!v.name.trim()) e.name = "Add your name.";
    if (!isEmail(v.email)) e.email = "Add an email like name@gmail.com.";
  }
  if (step === 1) {
    if (!v.cafe.trim()) e.cafe = "Add your cafe's name. A working name is fine.";
    if (!v.area.trim()) e.area = "Add the area or city.";
  }
  if (step === 2 && !v.needs.length) e.needs = "Pick at least one.";
  if (step === 3 && !cleanPhone(v.phone)) e.phone = "Check the number. It should have 10 digits.";
  return e;
}

export function SignUp() {
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Lead>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Lead, string>>>({});
  const [state, setState] = useState<"open" | "sending" | "failed" | "done">("open");
  const box = useRef<HTMLDivElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  const last = signUpSteps.length - 1;
  const done = state === "done";
  const [pay, setPay] = useState<Pay>("yearly");
  const picked = plans.find((p) => p.id === v.plan);
  const plan = picked && `${picked.name}, ${pay === "yearly" ? `yearly, ${rupees(deal(picked.price).year)}` : `monthly by autopay, ${rupees(picked.price)}`}`;
  const first = v.name.trim().split(" ")[0];

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("plan") ?? "";
    if (new URLSearchParams(location.search).get("pay") === "monthly") setPay("monthly");
    if (plans.some((p) => p.id === id)) setV((x) => ({ ...x, plan: id }));
    const met = () => { let n = ""; try { n = sessionStorage.getItem("guide-name") ?? ""; } catch {} if (n) setV((x) => (x.name ? x : { ...x, name: n })); }; // told to Anna
    met(); addEventListener("cafeos:name", met); return () => removeEventListener("cafeos:name", met);
  }, []);

  useEffect(() => { // after the first tap, put the cursor in the next question
    if (moved.current) {
      const find = (q: string) => box.current?.querySelector<HTMLElement>(q);
      (done ? find("h2") : find(".ask input") ?? find(".choice"))?.focus({ preventScroll: true });
    }
    if (moved.current) box.current?.scrollIntoView({ block: "nearest" });
  }, [step, done]);

  const put = <K extends keyof Lead>(k: K, x: Lead[K]) => { setV((o) => ({ ...o, [k]: x })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const go = (to: number) => { moved.current = true; setErrors({}); setStep(to); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = problems(step, v);
    setErrors(bad);
    const k = Object.keys(bad)[0];
    if (k) { box.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus(); return; }
    if (step < last) return go(step + 1);
    setState("sending");
    try {
      const body = new URLSearchParams({ "form-name": "signup", ...v, phone: cleanPhone(v.phone), needs: v.needs.join(", "), plan: plan ?? "", website: trap.current?.value ?? "" });
      const r = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (!r.ok) throw new Error(String(r.status));
      moved.current = true;
      setState("done");
    } catch { setState("failed"); }
  };

  const field = (k: "name" | "email" | "cafe" | "area" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="ask">
      {label}
      <input name={k} value={v[k]} onChange={(e) => put(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} maxLength={100} {...extra} />
      {errors[k] && <span className="err" id={`e-${k}`} role="alert">{errors[k]}</span>}
    </label>
  );

  return (
    <div className={done ? "su su-done" : "su"} ref={box}>
      <div className="su-main">
        {done ? (
          <div className="su-step">
            <h2 tabIndex={-1}>Thanks, {first}.</h2>
            <p className="lead">We have your details. Our team will call <span className="nowrap">{cleanPhone(v.phone)}</span> {replyTime}, {callTimes.find((c) => c.name === v.time)?.when}.</p>
            <div className="row">
              <a className="btn" href={`/table#${encodeURIComponent(v.cafe.trim())}`}>Try ordering as a guest</a>
              <a className="btn line" href={whatsapp(leadMessage(v, plan))} target="_blank" rel="noopener">Can&rsquo;t wait? WhatsApp us</a>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="su-top">
              <Cup level={(step + 0.35) / signUpSteps.length} ready={false} />
              <p>Question {step + 1} of {signUpSteps.length}</p>
              {step > 0 && <button type="button" className="su-back" onClick={() => go(step - 1)}>Back</button>}
            </div>
            <div className="su-step" key={step}>
              <h2 tabIndex={-1}>{signUpSteps[step].title}</h2>
              <p className="lead">{signUpSteps[step].text}</p>
              {step === 0 && (
                <>
                  <GoogleFill done={(name, email) => { setV((o) => ({ ...o, name, email })); go(1); }} />
                  {field("name", "Your name", { autoComplete: "name" })}
                  {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
                </>
              )}
              {step === 1 && (
                <>
                  {field("cafe", "Cafe name", { autoComplete: "organization" })}
                  {field("area", "Area and city", { autoComplete: "address-level2" })}
                </>
              )}
              {step === 2 && (
                <div role="group" aria-label={signUpSteps[2].title}>
                  <div className="choices">
                    {needs.map((n) => {
                      const on = v.needs.includes(n);
                      return <button type="button" className="choice" name="needs" key={n} aria-pressed={on} onClick={() => put("needs", on ? v.needs.filter((x) => x !== n) : [...v.needs, n])}>{n}</button>;
                    })}
                  </div>
                  {errors.needs && <span className="err" role="alert">{errors.needs}</span>}
                </div>
              )}
              {step === 3 && (
                <>
                  {field("phone", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 18 })}
                  <div className="ask" role="group" aria-label="Best time to call">
                    Best time to call
                    <div className="choices">
                      {callTimes.map((c) => <button type="button" className="choice" key={c.name} aria-pressed={v.time === c.name} onClick={() => put("time", c.name)}>{c.name}</button>)}
                    </div>
                  </div>
                  {picked && <div className="ask" role="group" aria-label="How you would like to pay">
                    {picked.name}, paid
                    <div className="choices">
                      <button type="button" className="choice" aria-pressed={pay === "yearly"} onClick={() => setPay("yearly")}>Yearly, {rupees(deal(picked.price).year)}. Save {rupees(deal(picked.price).save)}</button>
                      <button type="button" className="choice" aria-pressed={pay === "monthly"} onClick={() => setPay("monthly")}>Monthly, {rupees(picked.price)}</button>
                    </div>
                    <small className="su-fine">Nothing to pay now. We agree everything on the call.</small>
                  </div>}
                </>
              )}
              <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button className="btn su-go" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending" : step < last ? "Next" : "Ask for a call"}</button>
              {state === "failed" && <p className="err" role="alert">That didn&rsquo;t send. Your details are still here, so try again, or <a href={whatsapp(leadMessage(v, plan))} target="_blank" rel="noopener">send them on WhatsApp</a>.</p>}
              {step === last && <p className="su-fine">We use this only to contact you about CafeOS. <Link href="/privacy">Privacy</Link></p>}
            </div>
          </form>
        )}
      </div>

      <div className="ticket" aria-hidden="true">
        <p className="ticket-top"><b>Setup ticket</b><span>CafeOS</span></p>
        <Line label="Name" value={v.name.trim()} />
        <Line label="Cafe" value={[v.cafe.trim(), v.area.trim()].filter(Boolean).join(", ")} big />
        <Line label="First to set up" value={v.needs.join(", ")} />
        {plan && <Line label="Plan" value={plan} />}
        <Line label="Call" value={step === last || done ? v.time : ""} />
        {done && <span className="stamped">Received</span>}
      </div>
    </div>
  );
}

function Line({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return <p className={`tl${value ? " has" : ""}${big ? " tl-big" : ""}`}><small>{label}</small><span>{value}</span></p>;
}
