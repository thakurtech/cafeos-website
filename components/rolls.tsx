"use client";

import { useEffect, useRef, useState } from "react";
import { rupees } from "@/lib/logic";

/** An amount that rolls to its new value and always lands on it exactly. */
export function Rolls({ n }: { n: number }) {
  const [show, setShow] = useState(n), now = useRef(n);
  useEffect(() => {
    const from = now.current; if (from === n) return; if (matchMedia("(prefers-reduced-motion: reduce)").matches) { now.current = n; setShow(n); return; }
    let raf = 0; const t0 = performance.now(), step = (t: number) => { const k = Math.min(1, (t - t0) / 700), v = k < 1 ? from + (n - from) * (1 - (1 - k) ** 3) : n; now.current = v; setShow(v); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{rupees(show)}</>;
}
