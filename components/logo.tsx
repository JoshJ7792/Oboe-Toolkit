import { BEYOND, OBOE, SITE_NAME, VIEW_BOX } from "@/lib/logo";

/** The logo in the color of the text around it. The `.logo` rules in globals.css set its size and the weight of "Beyond". */
export const Logo = () => (
  <svg className="logo" viewBox={VIEW_BOX} role="img" aria-label={SITE_NAME}>
    <path className="beyond" d={BEYOND} />
    <path d={OBOE} />
  </svg>
);
