/** Concentric rings, as if looking into the bell of an oboe. Decoration only. */
export function Rings() {
  return (
    <svg className="rings" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="92" strokeWidth="14" />
      <circle cx="100" cy="100" r="62" strokeWidth="12" opacity=".5" />
      <circle cx="100" cy="100" r="35" strokeWidth="10" opacity=".8" />
      <circle cx="100" cy="100" r="12" fill="currentColor" stroke="none" style={{ color: "var(--gold)" }} />
    </svg>
  );
}
