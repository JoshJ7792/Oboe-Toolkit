import { ImageResponse } from "next/og";
import { markPicture } from "@/lib/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The home screen icon. Phones and tablets round its corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#17100f" }}>
        <img src={markPicture("#e6bd63")} width={132} height={132} alt="" />
      </div>
    ),
    size,
  );
}
