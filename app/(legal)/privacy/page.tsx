import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { accountsOpen } from "@/lib/accounts";
import { MIN_AGE } from "@/lib/age";
import { Contact, LegalPage, legalMetadata, Owner, Part } from "../parts";

export const metadata = legalMetadata("Privacy", "What BeyondOboe collects, who sees it and how to have it deleted.");

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <Part title="The short version">
        <ul className="points">
          <li>You can use everything except the lesson form without telling us who you are{accountsOpen && ", and without an account"}.</li>
          {accountsOpen && <li>If you make an account, a company called Clerk keeps your sign-in details for us.</li>}
          {accountsOpen && <li>We email you a newsletter only if you ask for it, and you can stop it at any time.</li>}
          <li>What you write in the lesson form is emailed to the teacher you chose.</li>
          <li>We have no ads and no visitor statistics, and we don’t sell personal details.</li>
          <li>YouTube loads only when you play something, and then it follows its own policy.</li>
        </ul>
        <p>BeyondOboe is run by <Owner />, called “we” here. Write to <Contact /> about anything on this page.</p>
      </Part>

      {accountsOpen && <Part title="When you make an account">
        <p>
          Accounts are optional and run by <ExternalLink href="https://clerk.com/legal/privacy">Clerk</ExternalLink>, a company in
          the United States that handles sign-in for us. It may store details in other countries too. Clerk keeps:
        </p>
        <ul className="points">
          <li><b>What you give it:</b> your email address, a password if you choose one, in a form nobody can read back, and your name or picture if you add them.</li>
          <li><b>What Google passes on</b> if you sign in that way: your name, email address and picture.</li>
          <li><b>When you sign in:</b> the time, your IP address, the rough location it suggests, and your browser and device.</li>
        </ul>
        <p>
          We can see these details and use them only to run your account, keep it safe and, if you ask for it, send you the newsletter. You can change them, or delete the
          account, from the account button at the top of any page: choose “Manage account”, then “Security” to delete it.
        </p>
        <p>
          If you are a member, Clerk also stores what you save here for us: your own lists, your plan, your mock rounds with
          which pieces felt shaky and your notes, and the festivals on your list. You can delete each of these on the audition prep
          and festival list pages, and deleting your account deletes them all.
        </p>
        <p>
          Membership is paid through <ExternalLink href="https://stripe.com/privacy">Stripe</ExternalLink>, which gets your card
          details. We never see your full card number. Clerk and we can see that you paid, when and how much.
        </p>
        <p>
          So that the site knows whether you are signed in, every page loads Clerk’s code. Clerk therefore sees the IP address and
          browser of all visitors, whether or not they have an account.
        </p>
      </Part>}

      {accountsOpen && <Part title="If you ask for the newsletter">
        <p>
          You need an account to get it, and it is off unless you turn it on, either while making your account or on
          the <Link href="/newsletter">newsletter page</Link>. Clerk then stores the time you asked with your account. We send it to
          your account’s main email address and use that choice for nothing else.
        </p>
        <p>
          To stop it, press “Stop the newsletter” on the same page. That erases the record that you asked, and so does deleting your
          account. Every issue will also have a link that stops it without signing in.
        </p>
        <p>We haven’t sent an issue yet. Before we do, this page will name the company that delivers it.</p>
      </Part>}

      <Part title="When you ask for a lesson">
        <p>
          The form asks whether the lessons are for you or for someone under 18, your name and email address, the student’s
          level, what you would like to work on, how you would like to meet and how often, when you are free, your time zone, your city if you
          give it, and whether you would like to buy reeds.
        </p>
        <p>We use this only to pass your request on. These are the people and companies that handle it:</p>
        <ul className="points">
          <li><b>The teacher</b> gets it as an email and replies to you directly. It stays in the teacher’s mailbox until the teacher deletes it.</li>
          <li>
            <b>Resend</b>, the company that delivers the email, stores it in the United States and{" "}
            <ExternalLink href="https://resend.com/security/gdpr">keeps it for 30 days</ExternalLink>.
          </li>
          <li><b>Vercel</b>, the company that hosts this site, carries the form from your browser to Resend.</li>
        </ul>
        <p>The website itself keeps no copy. If sending fails, it records that it failed, but not who you are or what you wrote.</p>
        <p>To stop floods of requests, the server notes your IP address when you send one. It keeps that only in memory for a while and never saves it.</p>
        <p>
          If you start lessons, the teacher may tell us that a student came from this site, so that we can work out the
          teacher’s fee to us.
        </p>
      </Part>

      <Part title="Students under 18">
        {accountsOpen && <p>
          You need to be {MIN_AGE} or older to make an account. The sign-up page asks for the month and year you were born, checks
          them in your browser, and sends us neither. The rest of the site works without an account at any age.
        </p>}
        <p>
          We ask a parent or guardian to fill in the form for anyone under 18, and the teacher writes to that adult. Please
          leave out the student’s full name, school and address.
        </p>
        <p>
          This site is not aimed at children under 13, and we don’t knowingly collect personal details from them. If you think
          a child has used the form{accountsOpen && `, or that someone under ${MIN_AGE} has an account`}, write to <Contact />. We will delete what we have
          and ask the teacher to do the same.
        </p>
      </Part>

      <Part title="What stays in your browser">
        <p>
          Your practice list, and the size and corner you choose for the player, are saved in your own browser and never sent to
          us. Clearing this site’s data in your browser removes them.
        </p>
        {accountsOpen && <p>
          Clerk sets cookies that keep you signed in and protect sign-in from bots. They aren’t used for ads or to follow you
          across other sites.
        </p>}
      </Part>

      <Part title="YouTube">
        <p>
          Recordings play through YouTube API Services. Nothing loads from YouTube until you press play. After that, YouTube can see your IP address and what you play, and it can set cookies and use them to recognize you on
          other sites. You can block or clear cookies in your browser’s settings, though a player may then stop working.
        </p>
        <p>
          <ExternalLink href="https://policies.google.com/privacy">Google’s privacy policy</ExternalLink> covers YouTube. We don’t receive your account details or
          listening history from it. Some recordings also have a link to Spotify, which loads nothing here.
        </p>
      </Part>

      <Part title="Visits to the site">
        <p>
          This site is delivered by a hosting company, <ExternalLink href="https://vercel.com/legal/privacy-notice">Vercel</ExternalLink>, which handles your IP address, browser type and the
          pages you open, to deliver the site and keep it secure. If you subscribe to the deadline calendar, your calendar app
          fetches it from us in the same way.
        </p>
      </Part>

      <Part title="Your choices">
        <p>
          Write to <Contact /> to ask what we have about you, or to have it corrected or deleted. We answer within 30 days, and we
          pass your request on to the teacher. You can also ask the teacher directly.
        </p>
        <p>
          We don’t follow you across other websites, so a “Do Not Track” or Global Privacy Control signal changes nothing here.
          YouTube may track you once you play something.
        </p>
      </Part>

      <Part title="Changes">
        <p>
          When this page changes, we change the date at the top.
        </p>
      </Part>
    </LegalPage>
  );
}
