"use client";

import { useEffect } from "react";

const leans = ".plans article, .sum, .founder-photo, .steps li", pulls = ".hero .btn, .plans .btn, .founder .btn";
/** With a mouse, big cards lean towards the pointer and the main buttons are drawn to it a little. Nothing on touch screens or with reduced motion. */
export function Alive() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let at: HTMLElement | null = null;
    const clear = () => { at?.style.removeProperty("transform"); at = null; };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(`${pulls}, ${leans}`) ?? null;
      if (el !== at) { clear(); at = el; el?.classList.add("lean"); } if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = el.matches(pulls) ? `translate(${x * 10}px, ${y * 8}px)` : `perspective(60rem) rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
    };
    document.addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", clear);
    return () => { clear(); document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", clear); };
  }, []);
  return null;
}
