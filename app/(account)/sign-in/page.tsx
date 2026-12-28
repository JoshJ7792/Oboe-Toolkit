import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import "../account.css";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="Sign in" />
      <section className="band account-page">
        <Suspense><SignInForm /></Suspense>
      </section>
    </Page>
  );
}
