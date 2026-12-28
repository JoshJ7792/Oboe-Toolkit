import { licenseIn } from "@/lib/license";
import { ExternalLink } from "./external-link";

/** Who may use a scan, with its license as a link when it has one. */
export function Rights({ text }: { text?: string }) {
  const license = licenseIn(text);
  if (!text || !license) return text;
  return <>{text.replace(license.url, "").trim()} <ExternalLink href={license.url}>{license.name}</ExternalLink></>;
}
