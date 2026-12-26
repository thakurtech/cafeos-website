"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { cleanName, fitTitle } from "@/lib/logic";

/* The visitor types their cafe's name once and every demo uses it. It stays in this tab's memory and is never sent or saved. */

const Cafe = createContext<{ name: string; setName: (v: string) => void }>({ name: "", setName: () => {} });
export const useCafe = () => useContext(Cafe);

export function CafeProvider({ children }: { children: ReactNode }) {
  const [raw, setName] = useState("");
  return <Cafe.Provider value={{ name: cleanName(raw), setName }}>{children}</Cafe.Provider>;
}

export function CafeName({ or }: { or: string }) {
  return <>{useCafe().name || or}</>;
}

export function HeroTitle() {
  const { name } = useCafe();
  return (
    <h1>
      <span className="h1-name" style={{ "--fit": fitTitle(name) } as React.CSSProperties}>{name || "Your cafe"}.</span>
      <span>Your customers.</span>
    </h1>
  );
}

export function NameInput() {
  const { setName } = useCafe();
  return (
    <label className="name-input">
      <span>See this page as your cafe</span>
      <input type="text" maxLength={24} placeholder="Type your cafe's name" autoComplete="off" enterKeyHint="done" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
    </label>
  );
}
