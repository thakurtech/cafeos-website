import Link from "next/link";
import { whatsapp } from "@/lib/logic";

/** Phones only: trying it stays one tap away while scrolling. */
export function ContactBar() {
  return (
    <div className="contact-bar">
      <Link className="btn" href="/start">Try it with your cafe</Link>
      <a className="btn line" href={whatsapp("Hi CafeOS, I'd like to know more.")} target="_blank" rel="noopener">WhatsApp</a>
    </div>
  );
}
