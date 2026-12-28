import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0369a1",
        }}
      >
        <div
          style={{
            width: 180,
            height: 180,
            display: "flex",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 999,
              background: "#fcd34d",
              position: "absolute",
              top: 38,
              left: 38,
            }}
          />
          <div
            style={{
              width: 96,
              height: 52,
              borderRadius: 999,
              background: "#ffffff",
              position: "absolute",
              bottom: 42,
              right: 28,
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
