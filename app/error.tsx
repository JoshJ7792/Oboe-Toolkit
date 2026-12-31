"use client";

import Link from "next/link";
import { PageHead } from "@/components/page-head";

/** Shown in place of a page that broke. The menu and the player keep working. */
export default function PageError() {
  return (
    <>
      <PageHead title="This page didn’t load">
        Something went wrong on our side, or your connection dropped. Your practice list and saved festivals are still here.
      </PageHead>
      <section className="band">
        <div className="count">
          <button type="button" className="play" onClick={() => window.location.reload()}>Try again</button>
          <Link className="more" href="/">Go to the home page</Link>
        </div>
      </section>
    </>
  );
}
