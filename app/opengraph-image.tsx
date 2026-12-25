import { ImageResponse } from "next/og";

export const alt = "CafeOS: one system for your whole cafe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b4a37", color: "#fff", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 44 }}>CafeOS</div>
        <div style={{ display: "flex", fontSize: 108, lineHeight: 1.05, letterSpacing: -4, maxWidth: 900 }}>One system for your whole cafe</div>
        <div style={{ display: "flex", fontSize: 34 }}>Plans from Rs 499 a month. No commission on direct orders.</div>
      </div>
    ),
    size,
  );
}
