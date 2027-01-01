import Image from "next/image";
import oboe from "@/images/oboe.webp";
import { ExternalLink } from "./external-link";

/** Yamaha's own photo of its YOB-831, shared under CC BY-SA 4.0, which asks for this credit. */
export function OboePhoto() {
  return (
    <>
      <Image className="oboe" src={oboe} alt="A black grenadilla oboe with silver keys, lying on its side" sizes="(max-width: 600px) 820px, (max-width: 1100px) and (orientation: portrait) 150vw, 94vw" preload />
      <p className="photo-credit">
        <ExternalLink href="https://commons.wikimedia.org/wiki/File:Yamaha_Oboe_YOB-831.tif">Photo</ExternalLink> by Yamaha Corporation,{" "}
        <ExternalLink href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</ExternalLink>, background removed
      </p>
    </>
  );
}
