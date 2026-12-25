import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "CafeOS: run your whole cafe on one ticket";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(join(process.cwd(), "assets/bagel-fat-one.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffb81c", color: "#2a1410", fontFamily: "Bagel" }}>
        <div style={{ display: "flex" }}>
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} style={{ width: 80, height: 90, background: i % 2 ? "#fff6df" : "#d51b5c", borderRadius: "0 0 40px 40px" }} />
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 118, lineHeight: 1, padding: "0 70px" }}>Run your whole cafe on one ticket</div>
        <div style={{ display: "flex", fontSize: 48, padding: "0 70px 50px" }}>CafeOS</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bagel", data: font, style: "normal", weight: 400 }] },
  );
}
