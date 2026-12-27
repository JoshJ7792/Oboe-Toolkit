/** Scrolls smoothly, or straight there for people who ask for less motion. */
export function scrollToElement(element: Element | null | undefined, block: ScrollLogicalPosition = "start") {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ block, behavior: calm ? "instant" : "smooth" });
}
