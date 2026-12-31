import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Figtree, Newsreader } from "next/font/google";
import { Accounts } from "@/components/accounts";
import { ExternalLink } from "@/components/external-link";
import { Logo } from "@/components/logo";
import { MusicStand } from "@/components/music-stand";
import { OldLinks } from "@/components/old-links";
import { PlayerDock } from "@/components/player-dock";
import { SiteNav } from "@/components/site-nav";
import { accountsOpen } from "@/lib/accounts";
import { showPolicies } from "@/lib/legal";
import { SITE_NAME } from "@/lib/logo";
import { teachers } from "@/lib/teachers";
import "./globals.css";

const newsreader = Newsreader({ subsets: ["latin", "latin-ext"], axes: ["opsz"], variable: "--font-display" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  openGraph: { siteName: SITE_NAME, type: "website" },
  // The name under the icon on an iPhone or iPad home screen. The site still opens in the browser.
  appleWebApp: { title: SITE_NAME, capable: false },
  description: "Orchestral excerpts, solo repertoire, audition lists and deadlines for oboists.",
};

/** The header's color, which is dark in light and dark mode alike. Browsers tint their own bars with it. */
export const viewport: Viewport = { themeColor: "#17100f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${figtree.variable}`}>
      <body>
        <Accounts>
          <SiteNav lessons={teachers.length > 0} accounts={accountsOpen} />
          <main id="main" tabIndex={-1}>{children}</main>
          <footer className="band">
            <Logo />
            {accountsOpen && <p><Link href="/membership">Membership</Link></p>}
            {showPolicies && <p><Link href="/privacy">Privacy</Link> and <Link href="/terms">terms</Link></p>}
            <p>
              Sheet music links go to the sites that host it. Check that a score is in the public domain where you live
              before you download it, and always confirm an audition list with the organization itself.
            </p>
            <p>
              Recordings play through YouTube and Spotify, which can set cookies and collect data once you press play. By
              playing a YouTube video here you agree to <ExternalLink href="https://www.youtube.com/t/terms">YouTube’s Terms of Service</ExternalLink>.
              See also <ExternalLink href="https://policies.google.com/privacy">Google’s</ExternalLink> and{" "}
              <ExternalLink href="https://www.spotify.com/legal/privacy-policy/">Spotify’s</ExternalLink> privacy policies.
            </p>
          </footer>
          <MusicStand />
          <PlayerDock />
          <OldLinks />
        </Accounts>
      </body>
    </html>
  );
}
