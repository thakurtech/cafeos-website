import type { CSSProperties } from "react";
import { width } from "@/lib/letters";

/** Big letters: every line is as wide as its place. Each letter stands by itself, so it can jump. */
export function Big({ as: T = "h2", lines, id, className = "" }: { as?: "h1" | "h2" | "p"; lines: string[]; id?: string; className?: string }) {
  return (
    <T className={`big ${className}`} id={id}>
      <span className="sr">{lines.join(" ")}</span>
      {lines.map((l, i) => <span key={i} className="big-l" aria-hidden="true" style={{ "--w": width(l).toFixed(3) } as CSSProperties}>{[...l].map((c, j) => <i key={j}>{c === " " ? "\u00a0" : c}</i>)}</span>)}
    </T>
  );
}
