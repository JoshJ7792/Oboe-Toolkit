// Lets the player's link open a piece on the repertoire page while the visitor is already there.
const EVENT = "open-piece";

/** Returns true when this page shows the piece itself, so there is no need to follow the link. */
export function openPiece(href: string) {
  const { pathname, hash } = new URL(href, window.location.href);
  if (!hash.startsWith("#r-") || pathname !== window.location.pathname) return false;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: hash.slice(3) }));
  return true;
}

export function onOpenPiece(open: (id: string) => void) {
  const listener = (e: Event) => open((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
