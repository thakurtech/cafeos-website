import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "CafeOS: your cafe, your customers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [font, photo] = await Promise.all(["rethink-800.ttf", "owner.png"].map((f) => readFile(join(process.cwd(), "assets", f))));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#eef0eb", color: "#141a17", fontFamily: "R", padding: "0 0 0 70px", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 0" }}>
          <div style={{ display: "flex", fontSize: 40 }}>CafeOS</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.95, letterSpacing: -5 }}><span>Your cafe.</span><span>Your</span><span>customers.</span></div>
        </div>
        <img src={`data:image/png;base64,${photo.toString("base64")}`} height={600} width={356} style={{ alignSelf: "flex-end", marginRight: 60 }} />
      </div>
    ),
    { ...size, fonts: [{ name: "R", data: font, weight: 800, style: "normal" }] },
  );
}
