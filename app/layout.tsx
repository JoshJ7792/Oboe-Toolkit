import type { Metadata } from "next";
import { Besley, Figtree } from "next/font/google";
import { OldLinks } from "@/components/old-links";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const besley = Besley({ subsets: ["latin", "latin-ext"], variable: "--font-besley" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: { default: "Oboe toolkit", template: "%s | Oboe toolkit" },
  description: "Orchestral excerpts, solo repertoire, audition lists and deadlines for oboists.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${besley.variable} ${figtree.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SiteNav />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="band">
          <p><b>Oboe toolkit</b></p>
          <p>
            Sheet music links go to the sites that host it. Check that a score is in the public domain where you live
            before you download it, and always confirm an audition list with the organization itself.
          </p>
        </footer>
        <OldLinks />
      </body>
    </html>
  );
}
