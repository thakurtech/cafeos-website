"use client";

import { useRef, useState } from "react";

export function Film() {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  return (
    <section className="film wrap" id="video" aria-label="CafeOS video">
      <video ref={v} poster="/video/poster.jpg" preload="none" playsInline controls={on} width={1280} height={720} onPlay={() => setOn(true)}>
        <source src="/video/cafeos.mp4" type="video/mp4" />
        <track kind="captions" src="/video/cafeos.vtt" srcLang="en" label="English" />
      </video>
      {!on && <button type="button" onClick={() => { setOn(true); void v.current?.play(); v.current?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>Watch in 57 seconds</button>}
    </section>
  );
}
