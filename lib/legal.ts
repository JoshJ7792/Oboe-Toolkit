import { showDrafts } from "./teachers";

/**
 * True until a lawyer has read the privacy page and the terms, and the site's owner agrees to every line.
 * Then set it to false and `EFFECTIVE` to the day they go public.
 */
const DRAFT = true;
export const EFFECTIVE = "";

/** Who runs the site. Set on the host, never in this public repository. README says how. */
export const owner = process.env.SITE_OWNER;
export const contact = process.env.SITE_CONTACT_EMAIL;
export const state = process.env.SITE_STATE;

/** Whether the privacy page and terms are finished. The lesson form takes no requests until they are. */
export const policiesReady = Boolean(!DRAFT && EFFECTIVE && owner && contact && state);
/** Drafts show while developing, or in a build made with SHOW_DRAFTS=1, as draft teachers do. */
export const showPolicies = policiesReady || showDrafts;
