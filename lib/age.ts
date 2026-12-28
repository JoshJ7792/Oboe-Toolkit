/** Clerk's terms rule out accounts for anyone younger without proof that a parent agreed. */
export const MIN_AGE = 16;

/**
 * Whether someone born in this month is old enough. `month` runs from 1 to 12.
 * We don't ask for the day, so in the month of the birthday itself the answer is still no.
 */
export function oldEnough(year: number, month: number, today: Date) {
  const months = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month);
  return months > MIN_AGE * 12;
}
