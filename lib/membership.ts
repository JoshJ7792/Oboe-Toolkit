import { hasKeys } from "./accounts";

/** The plan's key in Clerk's dashboard. The price people pay is the one set there. */
export const PLAN = "member";

/** Shown until the membership is on sale. Change it here, and in Clerk's dashboard when the plan exists. */
export const PRICE = "$4.99";

/** Whether people can buy it. Set CLERK_BILLING=1 once the plan exists in Clerk. */
export const onSale = hasKeys && process.env.CLERK_BILLING === "1";
