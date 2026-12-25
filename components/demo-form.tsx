"use client";

import { useState, type FormEvent } from "react";
import { whatsapp } from "@/lib/logic";

const times = ["Morning", "Afternoon", "Evening", "Any time"];

/** No server and no stored data: the form writes a WhatsApp message for the visitor to send. */
export function DemoForm() {
  const [link, setLink] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const href = whatsapp(
      `Hi CafeOS, I'd like a demo.\nName: ${get("name")}\nCafe: ${get("cafe")}\nArea: ${get("area")}\nBest time: ${get("time")}`,
    );
    setLink(href);
    window.open(href, "_blank", "noopener");
  };

  return (
    <form className="demo-form" onSubmit={submit}>
      <label>Your name<input name="name" required maxLength={80} autoComplete="name" /></label>
      <label>Cafe name<input name="cafe" required maxLength={80} autoComplete="organization" /></label>
      <label>Area and city<input name="area" required maxLength={80} placeholder="Sector 63, Noida" /></label>
      <fieldset>
        <legend>Best time to call</legend>
        <span className="chips">
          {times.map((t, i) => (
            <label key={t}><input type="radio" name="time" value={t} defaultChecked={i === 3} /><span>{t}</span></label>
          ))}
        </span>
      </fieldset>
      <button className="btn btn-light wide" type="submit">Book a demo on WhatsApp</button>
      <p role="status">
        {link ? (
          <>Press send in WhatsApp to finish. <a href={link} target="_blank" rel="noopener">Open WhatsApp again</a></>
        ) : (
          "Opens WhatsApp with your details filled in. You press send."
        )}
      </p>
    </form>
  );
}
