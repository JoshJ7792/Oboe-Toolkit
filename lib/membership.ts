import { hasKeys } from "./accounts";

/** The plan's key in Clerk's dashboard. The price people pay is the one set there. */
export const PLAN = "member";

/** Shown on the membership page. Clerk's dashboard decides what people pay, so change both together. */
export const PRICE = "$4.99";

/** The free trial's length, as set on the plan in Clerk's dashboard. Change both together. */
export const TRIAL_DAYS = 3;

/** Whether people can buy it. Set CLERK_BILLING=1 once the plan exists in Clerk. */
export const onSale = hasKeys && process.env.CLERK_BILLING === "1";
