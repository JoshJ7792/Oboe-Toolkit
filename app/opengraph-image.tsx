import { ImageResponse } from "next/og";
import { logoPicture, SITE_NAME } from "@/lib/logo";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture messages and social apps show with a link to the site. */
export default function LinkPicture() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#211d19" }}>
        <img src={logoPicture("#faf5ea")} width={894} height={140} alt="" />
      </div>
    ),
    size,
  );
}
