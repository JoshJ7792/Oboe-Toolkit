/** Scrolls smoothly, or straight there for people who ask for less motion. */
export function scrollToElement(element: Element | null | undefined, block: ScrollLogicalPosition = "start") {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ block, behavior: calm ? "instant" : "smooth" });
}

/** Shows a screw in the repair drawing. On a phone the panel covers the lower half, so the screw goes near the top. */
export function scrollToScrew(screw: Element | null) {
  scrollToElement(screw, window.matchMedia("(max-width: 860px)").matches ? "start" : "center");
}

/** Pressing Search on a phone leaves its keyboard over the results, because nothing is sent. */
export function hideKeyboard() {
  if (window.matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
}
