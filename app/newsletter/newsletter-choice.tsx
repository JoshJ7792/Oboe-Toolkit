"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { asking, leaving, wantsNewsletter } from "@/lib/newsletter";

/** One button to get the newsletter, and the same button to stop it. */
export function NewsletterChoice() {
  const { isLoaded, user } = useUser();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!isLoaded) return <div aria-live="polite"><p className="soft">Checking whether you’re signed in…</p></div>;
  if (!user) {
    return (
      <div aria-live="polite">
        <h2>Get it with a free account</h2>
        <p>We send it to the address on your account, and you can stop it here whenever you like.</p>
        <Link className="play" href="/sign-up?back=%2Fnewsletter">Create an account</Link>
        <p><Link className="more" href="/sign-in?back=%2Fnewsletter">I already have one</Link></p>
      </div>
    );
  }

  const on = wantsNewsletter(user.unsafeMetadata);
  const address = user.primaryEmailAddress?.emailAddress ?? "the address on your account";
  const change = async () => {
    setSaving(true);
    // Offline, Clerk answers without an error and without saving, so this looks at what came back.
    const saved = await user.updateMetadata({ unsafeMetadata: on ? leaving : asking() })
      .then((after) => wantsNewsletter(after.unsafeMetadata) !== on, () => false);
    setFailed(!saved);
    setSaving(false);
  };

  return (
    <>
      <div aria-live="polite">
        <h2>{on ? "You’re signed up" : "You’re not signed up"}</h2>
        <p>{on ? <>It will go to <b>{address}</b>.</> : <>We would send it to <b>{address}</b>.</>}</p>
        {/* Stays one button, so the keyboard doesn't lose its place. */}
        <button type="button" className={on ? undefined : "play"} aria-disabled={saving} onClick={() => !saving && void change()}>
          {saving ? "Saving…" : on ? "Stop the newsletter" : "Send me the newsletter"}
        </button>
      </div>
      {failed && !saving && <p role="alert">That wasn’t saved. Check your connection and try again.</p>}
    </>
  );
}
