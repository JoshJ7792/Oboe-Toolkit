import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHead title="That page isn’t here">
      It may have been renamed. See <Link href="/excerpts">all excerpts</Link> or <Link href="/">start from the home page</Link>.
    </PageHead>
  );
}
