"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** A card visitors can pick up. It springs back when let go. Only for cards without buttons. */
export function Drag({ className, children }: { className: string; children: ReactNode }) {
  const from = useRef<[number, number] | null>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!from.current) return;
    const x = e.clientX - from.current[0], y = e.clientY - from.current[1];
    e.currentTarget.style.translate = `${x}px ${y}px`;
    e.currentTarget.style.rotate = `${Math.max(-14, Math.min(14, x / 14))}deg`;
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    from.current = null;
    e.currentTarget.classList.remove("held");
    e.currentTarget.style.translate = e.currentTarget.style.rotate = "";
  };
  return (
    <div
      className={`card float drag ${className}`}
      onPointerDown={(e) => { from.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add("held"); }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end}
    >{children}</div>
  );
}
