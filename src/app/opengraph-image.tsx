import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Abonem";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const icon = await readFile(join(process.cwd(), "public/icons/icon-512.png"));
  const src = `data:image/png;base64,${icon.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        background: "#f3ecdc",
        color: "#6e1a2e",
      }}
    >
      {/* ImageResponse yalnızca ham img kabul eder. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={280} height={280} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 84, fontWeight: 700 }}>Abonem</div>
        <div style={{ fontSize: 32, color: "#3f2a2e" }}>
          Aboneliklerini tek yerde topla
        </div>
      </div>
    </div>,
    { ...size },
  );
}
