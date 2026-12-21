import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1D61E7 0%, #2563EB 100%)",
          borderRadius: "110px",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <svg
          width="250"
          height="250"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <circle cx="11.5" cy="14" r="2.5" />
          <path d="M13.5 16l2 2" />
        </svg>
        <div
          style={{
            marginTop: 12,
            fontSize: 54,
            fontWeight: 900,
            letterSpacing: "-1px",
          }}
        >
          BashaKhuji
        </div>
      </div>
    ),
    { ...size }
  );
}
