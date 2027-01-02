/** Scrolls smoothly, or straight there for people who ask for less motion. */
export function scrollToElement(element: Element | null | undefined, block: ScrollLogicalPosition = "start") {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ block, behavior: calm ? "instant" : "smooth" });
}

/** Pressing Search on a phone leaves its keyboard over the results, because nothing is sent. */
export function hideKeyboard() {
  if (window.matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
}
