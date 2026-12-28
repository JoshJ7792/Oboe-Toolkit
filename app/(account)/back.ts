import { useSearchParams } from "next/navigation";

/** The page to go back to, from the address. Only a path on this site counts, so a link can't send people elsewhere. */
export function useBack() {
  const back = useSearchParams().get("back") ?? "/";
  return /^\/(?![/\\])[\w\-/]*$/.test(back) ? back : "/";
}

export const withBack = (page: string, back: string) => (back === "/" ? page : `${page}?back=${encodeURIComponent(back)}`);
