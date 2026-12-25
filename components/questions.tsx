"use client";

import { useState } from "react";
import { searchQuestions, whatsapp } from "@/lib/logic";

export function Questions() {
  const [text, setText] = useState("");
  const asked = text.trim();
  const found = searchQuestions(asked);

  return (
    <div className="wrap split">
      <div>
        <h2>Questions, answered</h2>
        <label className="ask-box">
          <span>Type your question</span>
          <input
            type="search" value={text} maxLength={300} autoComplete="off" enterKeyHint="search"
            placeholder="Will it work on my old tablet?"
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        {asked && (
          <a className="btn btn-main" href={whatsapp(`Hi CafeOS, my question: ${asked}`)} target="_blank" rel="noopener">
            Send this question on WhatsApp
          </a>
        )}
        <p className="sr" role="status">{asked ? `${found.length} answers found` : ""}</p>
      </div>
      <div className="answers">
        {found.map((f, i) => (
          <details key={asked ? `s-${f.q}` : f.q} open={i === 0}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
        {!found.length && <p className="no-answer">We haven&rsquo;t written an answer to that yet. Send it on WhatsApp and a person will reply.</p>}
      </div>
    </div>
  );
}
