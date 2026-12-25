import { site } from "@/content/site";
import { whatsapp } from "@/lib/logic";

/** Phones only: contact stays one tap away while scrolling. */
export function ContactBar() {
  return (
    <div className="contact-bar">
      <a className="btn btn-rani" href={whatsapp("Hi CafeOS, I'd like to know more.")} target="_blank" rel="noopener">WhatsApp us</a>
      <a className="btn btn-paper" href={`tel:+${site.phone}`}>Call</a>
    </div>
  );
}
