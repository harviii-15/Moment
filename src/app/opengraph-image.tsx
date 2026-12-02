import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "MOMENT — Make every moment count";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(circle at 75% 28%, rgba(255,210,122,0.34) 0%, rgba(232,169,58,0.12) 30%, #0B0B0C 68%)",
          backgroundColor: "#0B0B0C",
          color: "#F5F3EF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "24px",
            letterSpacing: "0.22em",
            color: "#FFC95C",
          }}
        >
          MOMENT
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "72px", fontWeight: 300, lineHeight: 1.05 }}>
            Make every moment count.
          </div>
          <div style={{ fontSize: "28px", color: "#8E9094" }}>
            Tasks · Timeline · Focus · Habits · Goals · Insights · Notes
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
