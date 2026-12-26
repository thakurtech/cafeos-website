"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { type FeatureId } from "@/content/site";
import { kept, rupees } from "@/lib/logic";

/* Each feature has a photo and one small card that visitors can use. Names and numbers are samples. */

function Pick<T extends string>({ label, options, value, set }: { label: string; options: readonly T[]; value: T; set: (v: T) => void }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map((o) => <button type="button" key={o} aria-pressed={o === value} onClick={() => set(o)}>{o}</button>)}
    </div>
  );
}

function Photo({ name, w, h, alt }: { name: string; w: number; h: number; alt: string }) {
  return <img className="photo" src={`/photos/${name}.webp`} width={w} height={h} alt={alt} loading="lazy" />;
}

const occasions = ["Diwali", "Birthday", "New Year"] as const;
const amounts = ["₹500", "₹1,000", "₹2,000"] as const;

const wishes: Record<(typeof occasions)[number], string> = { Diwali: "Happy Diwali", Birthday: "Happy birthday", "New Year": "Happy New Year" };

function Gift() {
  const [occasion, setOccasion] = useState<(typeof occasions)[number]>("Diwali");
  const [amount, setAmount] = useState<(typeof amounts)[number]>("₹500");
  const [to, setTo] = useState("Meher");
  const [back, setBack] = useState(false);
  return (
    <>
      <Photo name="gift" w={743} h={1010} alt="A woman laughing as she holds a wrapped gift" />
      <div className="card main">
        <Pick label="Occasion" options={occasions} value={occasion} set={(v) => { setOccasion(v); setBack(false); }} />
        <Pick label="Amount" options={amounts} value={amount} set={(v) => { setAmount(v); setBack(false); }} />
        <label className="to">Who is it for?<input value={to} maxLength={16} autoComplete="off" onChange={(e) => { setTo(e.target.value); setBack(true); }} /></label>
      </div>
      <button type="button" className={`side flip ${back ? "turned" : ""}`} data-occasion={occasion} aria-pressed={back} onClick={() => setBack(!back)}>
        <span className="face" aria-hidden={back}><small>Your cafe</small><strong>{amount}</strong><small>Tap to turn over</small></span>
        <span className="face rear" aria-hidden={!back}><strong>{wishes[occasion]}{to.trim() && `, ${to.trim()}`}!</strong><small>{amount} to spend at your cafe</small></span>
      </button>
    </>
  );
}

function Pass() {
  const [used, setUsed] = useState(7);
  const full = used === 10;
  return (
    <div className="pass">
      <small>Aditi&rsquo;s coffee pass at your cafe</small>
      <p className="big" aria-live="polite" key={used}>{full ? "All used" : `${10 - used} left`}</p>
      <div className="stamps" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className={i < used ? "on" : ""} style={{ "--turn": `${((i * 47) % 40) - 20}deg` } as CSSProperties}>
            <svg viewBox="0 0 24 24"><path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.5a2 2 0 0 1 0 4H16M8.500 6.500v-2M12.500 6.500v-2" /></svg>
          </i>
        ))}
      </div>
      <button type="button" className="go" onClick={() => setUsed(full ? 0 : used + 1)}>{full ? "Renew for ₹999" : "Serve a coffee"}</button>
    </div>
  );
}

const groups = ["Gone quiet", "Regulars", "Birthday today"] as const;
const messages: Record<(typeof groups)[number], [string, string, string]> = {
  "Gone quiet": ["Kabir", "We miss you, Kabir! Your next coffee is on us this week.", "Ha, okay. See you tomorrow!"],
  Regulars: ["Aditi", "Aditi, you get first pick of our new winter menu. Table for two on Saturday?", "Yes please, 5 pm"],
  "Birthday today": ["Meher", "Happy birthday, Meher! Come by for a slice of cake, our treat.", "Bringing four friends!"],
};

function Whatsapp() {
  const [who, setWho] = useState<(typeof groups)[number]>("Gone quiet");
  const [step, setStep] = useState(0); // 0 draft, 1 sent, 2 typing, 3 replied
  const [name, text, reply] = messages[who];
  useEffect(() => {
    if (step !== 1 && step !== 2) return;
    const t = setTimeout(() => setStep(step + 1), step === 1 ? 700 : 1500);
    return () => clearTimeout(t);
  }, [step]);
  const next = groups[(groups.indexOf(who) + 1) % groups.length];
  const choose = (v: (typeof groups)[number]) => { setWho(v); setStep(0); };
  return (
    <div className="chat">
      <div className="chat-pick"><Pick label="Send to" options={groups} value={who} set={choose} /></div>
      <div className="thread" aria-live="polite">
        <small>Your cafe to {name}</small>
        <p className={step ? "bubble sent" : "bubble"} key={who}>{text}</p>
        {step === 2 && <p className="bubble reply typing"><span className="sr">{name} is typing</span><i /><i /><i /></p>}
        {step === 3 && <p className="bubble reply">{reply}</p>}
      </div>
      <button type="button" className="go" disabled={step === 1 || step === 2} onClick={() => (step === 3 ? choose(next) : setStep(1))}>{step === 3 ? `Try "${next}"` : step ? "Sent" : "Send"}</button>
    </div>
  );
}

const views: Record<FeatureId, () => ReactNode> = { gift: Gift, pass: Pass, whatsapp: Whatsapp };

export function FeatureCards({ id }: { id: FeatureId }) {
  const View = views[id];
  return <div className={`stage stage-${id}`}><View /></div>;
}
