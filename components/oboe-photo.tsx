import Image from "next/image";
import oboe from "@/images/oboe.webp";
import { ExternalLink } from "./external-link";

/** Yamaha's own photo of its YOB-831, shared under CC BY-SA 4.0, which asks for this credit. */
export function OboePhoto() {
  return (
    <>
      <Image className="oboe" src={oboe} alt="A black grenadilla oboe with silver keys, lying on its side" sizes="(max-width: 600px) 1500px, (max-width: 1000px) 230vw, max(150vw, 1150px)" preload />
      <p className="photo-credit">
        <ExternalLink href="https://commons.wikimedia.org/wiki/File:Yamaha_Oboe_YOB-831.tif">Photo</ExternalLink> by Yamaha Corporation,{" "}
        <ExternalLink href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</ExternalLink>, background removed
      </p>
    </>
  );
}
