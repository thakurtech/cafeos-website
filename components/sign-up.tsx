"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { whatsapp } from "@/lib/logic";
import { useCafe } from "./cafe";

/** No server and no stored data: the form writes a WhatsApp message for the visitor to send. */
export function SignUp() {
  const [link, setLink] = useState("");
  const { name } = useCafe();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const href = whatsapp(`Hi CafeOS, I'd like it for my cafe.\nName: ${get("name")}\nCafe and area: ${get("cafe")}\nPhone: ${get("phone")}`);
    setLink(href);
    window.open(href, "_blank", "noopener");
  };
  return (
    <form className="form" onSubmit={submit}>
      <label>Your name<input name="name" required maxLength={80} autoComplete="name" /></label>
      <label>Cafe name and area<input name="cafe" required maxLength={120} key={name} defaultValue={name} /></label>
      <label>Phone number<input name="phone" type="tel" required maxLength={16} pattern="[0-9+ \-]{10,16}" title="10 digits" autoComplete="tel" /></label>
      <button className="btn" type="submit">Sign up on WhatsApp</button>
      <p role="status">{link ? <>Press send in WhatsApp to finish. <a href={link} target="_blank" rel="noopener">Open WhatsApp</a></> : <>Opens WhatsApp with your details filled in. You press send. <Link href="/privacy">Privacy</Link></>}</p>
    </form>
  );
}
