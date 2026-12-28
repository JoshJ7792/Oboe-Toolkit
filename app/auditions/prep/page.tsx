import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PrepProvider } from "@/components/prep-provider";
import { accountsOpen } from "@/lib/accounts";
import { mockLists, mockPieces } from "@/lib/data";
import { AuditionPrep } from "./audition-prep";
import "./prep.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Audition prep",
  description: "Set out what to practice each day until an audition, keep your own lists, and see which excerpts still feel shaky.",
};

export default function PrepPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <section className="head band">
        <Link className="back" href="/auditions/mock">Mock audition</Link>
        <h1>Audition prep</h1>
        <p>Choose a list and a date, and get something to practice every day until then.</p>
      </section>
      <PrepProvider accounts><AuditionPrep lists={mockLists} excerpts={mockPieces} /></PrepProvider>
    </Page>
  );
}
