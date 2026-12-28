import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import "../account.css";
import { SignUpAfterAge } from "./sign-up-after-age";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function SignUpPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="Create an account">Excerpts, scores, audition lists and mock auditions are open without one.</PageHead>
      <section className="band account-page">
        <Suspense><SignUpAfterAge /></Suspense>
      </section>
    </Page>
  );
}
