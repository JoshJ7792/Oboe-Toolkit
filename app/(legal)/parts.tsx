import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { contact, EFFECTIVE, owner, policiesReady, showPolicies, state } from "@/lib/legal";
import "./legal.css";

export const legalMetadata = (title: string, description: string): Metadata =>
  showPolicies ? { title, description, robots: policiesReady ? undefined : { index: false } } : {};

/** The frame both pages share. The public site has neither page until they are finished. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  if (!showPolicies) notFound();
  return (
    <Page>
      <PageHead title={title}>
        {policiesReady ? `In effect from ${EFFECTIVE}.` : "Draft. Only a preview shows this page. Marked details are still missing."}
      </PageHead>
      <section className="band"><div className="legal">{children}</div></section>
    </Page>
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2>{children}</section>;
}

export const Needed = ({ children }: { children: string }) => <span className="needed">{children}</span>;
export const Owner = () => owner ?? <Needed>legal name of the person or company running the site</Needed>;
export const State = () => state ?? <Needed>state</Needed>;
export const Contact = () => (contact ? <a href={`mailto:${contact}`}>{contact}</a> : <Needed>contact email</Needed>);
