import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#101B2D",
          borderRadius: "14px",
        }}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="32"
            cy="32"
            r="24"
            stroke="#C6A978"
            strokeWidth="2.4"
          />
          <path
            d="M32 8C22 14 17 22.5 17 32C17 41.5 22 50 32 56"
            stroke="#C6A978"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M32 4L35.6 28.4L60 32L35.6 35.6L32 60L28.4 35.6L4 32L28.4 28.4L32 4Z"
            fill="#C6A978"
          />
          <path d="M32 32L41 23L35.6 28.4L32 32Z" fill="#FFFFFF" />
          <path d="M32 32L23 41L28.4 35.6L32 32Z" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="2.4" fill="#101B2D" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}