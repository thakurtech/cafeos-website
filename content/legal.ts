import { FREE_MONTHS, site } from "./site";

/** Policy pages. Each key is its address, for example /privacy. Update `updated` whenever the meaning changes. */
export const updated = "2 January 2027";

export type Policy = { title: string; description: string; short: string[]; sections: { h: string; p: string[] }[] };

const reach = `Message or call us on ${site.phoneDisplay}.`;

export const policies: Record<string, Policy> = {
  privacy: {
    title: "Privacy",
    description: "What CafeOS collects, why, and how to have it removed.",
    short: [
      "This website has no accounts, no ads and no tracking cookies.",
      "We get your details only when you sign up, message or call us.",
      "Your guests’ details belong to your cafe. We don’t sell them.",
    ],
    sections: [
      { h: "On this website", p: ["When you finish the form, or ask Anna for a call, we receive what you typed or chose: your name, email, phone number, cafe, area, number of tables, what you use today, your numbers if you used the savings sliders, what you want set up and when to call. Netlify, the company that hosts this website, stores it for us and emails us a copy. Nothing is sent before you press the last button.", "If you use the Google button, Google shares your name and email so the form can fill them in. It doesn’t create an account with us.", "Our hosting company records basic technical logs, such as IP addresses and the pages requested, to run the site and keep it secure."] },
      { h: "When you contact us", p: ["We use your name, email, phone number and cafe details to reply, show you CafeOS and set it up for you. If you don’t go ahead, ask us and we delete them. If you message us on WhatsApp, WhatsApp handles those messages under its own privacy policy."] },
      { h: "When your cafe uses CafeOS", p: ["We store what the service needs: your cafe and staff details, your menu, your orders, and the guest details you or your guests enter, such as a name, phone number, order history and table bookings.", "If a guest becomes a member of your cafe, we also store what they choose to tell you: their birthday without the year, a favourite item and whether they eat vegetarian. If they use Google to join, Google tells us their name, email and an account number, and we use those only to sign them in at your cafe. We never see their Google password, and we don’t use Google information for ads.", "A member can leave from their membership page at any time. That deletes their details, stamps and treats. Bills stay without a name on them. We keep a scrambled code, which can’t be turned back into a name or number, only so that a welcome treat isn’t given twice.", "Your cafe decides how its guests’ details are used. We handle them for you, to provide the service and support."] },
      { h: "WhatsApp messages to guests", p: ["Send offers only to guests who agreed to receive them, and stop when a guest asks you to.", "Offers and bills open in your own WhatsApp, and you press send. We note which guest an offer was opened for and when, so nobody gets too many. If you type a number only to send a bill, we don’t keep it."] },
      { h: "Gift cards", p: ["When someone sends a gift card from a cafe, we store the names and message they type and what is left on the card. Anyone who has the link can see and spend it."] },
      { h: "Home delivery", p: ["If a guest asks for delivery, we store the address they type. If they share where they are, we store that place too, to work out how far it is. Both stay on the order until the guest or the cafe asks for them to be deleted. The address is also kept on the guest’s own phone for next time.", "Whoever carries the order gets a private link with the address, the phone number and what to collect. It stops showing them once the order is delivered, or after twelve hours."] },
      { h: "Office orders", p: ["When a company asks your cafe for a price, we store what it types: its name, who is asking, a phone number, the address and, if it wants one on the bill, a GST number. Your cafe sees it, and so can anyone who has the private link to that order.", "What was typed also stays on that person’s own device for two weeks, so they don’t have to type it again."] },
      { h: "Bringing a friend", p: ["If a member shares their link and a friend joins with it, we note who sent it, so both get their treat. The friend sees the member’s first name."] },
      { h: "Trying the demo with Anna", p: ["The demo runs inside your own browser. Your name, your cafe’s name and everything you tap in it stay in that browser tab and are forgotten when you close it. We receive something only if you ask for a call, or send us the WhatsApp message Anna writes for you.", "If you use a photo of your menu, it is read inside your browser too. The photo and the dishes aren’t sent to us. If you ask for a call or message us, we only see how many dishes there were.", "The guests, orders and phone numbers in the demo are made up. Your browser fetches the demo’s database program, and the one that reads a menu photo, from jsDelivr, a public library of free software. It sees an ordinary request, such as your IP address, and nothing you type."] },
      { h: "Phone notifications", p: ["If a guest asks to be told when an order is ready, their browser gives us an address for that phone. We use it once, for that order, and then delete it. Owners can turn on alerts for their own device and turn them off again. Notifications travel through the browser maker, such as Google or Apple."] },
      { h: "Speaking an order", p: ["Staff can say an order at the counter instead of tapping it. Their browser turns the speech into words, and may send the sound to its maker, such as Google or Apple, to do it. We don’t record or keep the sound or the words. It starts only when someone presses the button, and the owner can turn it off."] },
      { h: "Signing in to CafeOS", p: ["Cafe owners and staff can sign in with a password, a fingerprint or face, or Google. A fingerprint or face never leaves the person’s own device. We keep only a public key that proves it is the same device. If someone uses Google, Google tells us their name, email and an account number, and we use those only to sign them in."] },
      { h: "Payments", p: ["Online payments go through a payment company such as Razorpay. Card numbers and UPI PINs are entered with them. We don’t see or store those."] },
      { h: "Who else sees the information", p: ["Companies that help us run CafeOS, such as hosting, payment and messaging providers, and only for that work. We may also share information when the law requires it. We don’t sell personal information."] },
      { h: "How long we keep it", p: ["We keep your cafe’s information while you use CafeOS. When you leave, you can ask for a copy and ask us to delete it. We may have to keep some records, such as invoices, for as long as the law asks.", "Every night we make a locked copy of everything, so nothing is lost if something breaks. GitHub stores it for us and can’t open it. Each copy is deleted after 30 days, so details you delete are gone from the copies by then too."] },
      { h: "Your choices", p: ["You can ask what we hold about you, correct it, or ask us to delete it. If you are a guest of a cafe, ask the cafe first, or contact us and we will pass it on.", reach] },
      { h: "Children", p: ["CafeOS is sold to businesses. It isn’t meant for anyone under 18 to sign up to."] },
    ],
  },
  terms: {
    title: "Terms",
    description: "The agreement between CafeOS and the cafes that use it.",
    short: [
      "You pay by the year or by the month, per outlet. We take no commission.",
      "We agree what is included, and when, before you pay.",
      "Your menu, orders and guest list stay yours.",
    ],
    sections: [
      { h: "Using CafeOS", p: ["These terms apply when you use this website or CafeOS for your cafe. By asking us to set it up, you confirm that you can make decisions for that business."] },
      { h: "Setup and features", p: ["Before you pay, we send you a written message saying which features are included and from when. That message is part of our agreement."] },
      { h: "Price and payment", p: [`Plans are paid yearly or monthly, for each outlet. The current prices are on the plans page. Taxes, if any, are shown before you pay.`, `A yearly plan costs the same as ${12 - FREE_MONTHS} monthly payments. It is paid once, its price stays the same for that year, and it doesn’t renew by itself.`, "A monthly plan is paid by autopay, which you approve with your bank or UPI app. They tell you before each payment, and you can cancel autopay with them or ask us to.", "Payment, WhatsApp and SMS companies may charge their own fees. If we change a monthly price, we tell you at least 30 days before."] },
      { h: "What you are responsible for", p: ["Your menu, prices, taxes, food licences and the quality of what you serve.", "Honouring the gift cards, passes, points and offers you sell or give to guests.", "Getting guests’ permission before sending them offers.", "Keeping your passwords safe and giving access only to your own staff."] },
      { h: "What isn’t allowed", p: ["Using CafeOS for anything illegal, sending spam, trying to break into it, or reselling it without our written permission."] },
      { h: "Your information and ours", p: ["Your cafe’s name, menu, photos, orders and guest list belong to you. You let us use them to run the service for you. The CafeOS software, name and design belong to us."] },
      { h: "When something goes wrong", p: ["We work to keep CafeOS running, but we can’t promise it will never stop. Keep another way to take orders for a power cut or a network failure.", "As far as the law allows, the most we owe you for any claim is what you paid us in the three months before it. Nothing here removes rights that the law gives you."] },
      { h: "Ending it", p: ["You can stop a monthly plan at the end of any month. A yearly plan runs until the end of the year you paid for. We can stop the service if you don’t pay or if you break these terms, and we tell you first unless there is a serious risk. You can ask for a copy of your information within 30 days of leaving."] },
      { h: "Law", p: ["Indian law applies to these terms. Please talk to us first about any problem. Most can be settled in a message.", reach] },
    ],
  },
  refunds: {
    title: "Refunds and cancellation",
    description: "How to stop a CafeOS plan and when you get money back.",
    short: [
      "Stop monthly at the end of any month. Yearly runs for the year.",
      "Full refund if we haven’t started your setup.",
      "Money back if we don’t deliver what we agreed.",
    ],
    sections: [
      { h: "Stopping your plan", p: ["Monthly: cancel autopay in your bank or UPI app, or message us, before your next payment. Your plan stays on until the end of the month you have paid for, and you are not charged again.", "Yearly: your plan stays on until the end of the year you have paid for. It doesn’t renew by itself, so you aren’t charged again unless you choose to."] },
      { h: "Before setup starts", p: ["If you change your mind before we begin setting up your cafe, we refund everything you paid."] },
      { h: "After setup starts", p: ["We don’t refund part of a month that has already begun, or the rest of a yearly plan if you decide to stop early. That changes if we miss something we agreed, as the next section says."] },
      { h: "If we miss what we agreed", p: ["If a feature we promised in writing isn’t available by the agreed date, you can cancel and we refund the months in which it was missing. On a yearly plan, that means those months’ share of the yearly price, and the unused months after you cancel."] },
      { h: "Charged twice or by mistake", p: ["Tell us and we refund the extra amount in full."] },
      { h: "How refunds reach you", p: ["We send approved refunds to the original payment method within 7 working days. Your bank may take a few days more."] },
      { h: "Your guests’ orders", p: ["Refunds for food, gift cards and passes bought from a cafe are decided by that cafe. Guests should contact the cafe directly."] },
      { h: "Ask for a refund", p: [reach, "Send your cafe’s name and the date you paid."] },
    ],
  },
};
