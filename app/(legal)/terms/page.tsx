import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { accountsOpen } from "@/lib/accounts";
import { MIN_AGE } from "@/lib/age";
import { owner } from "@/lib/legal";
import { teachers } from "@/lib/teachers";
import { Contact, LegalPage, legalMetadata, Needed, Owner, Part, State } from "../parts";

export const metadata = legalMetadata("Terms", "The terms for using BeyondOboe and asking for lessons through it.");

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <Part title="Using this site">
        <p>
          BeyondOboe is run by <Owner />, called “we” here. By using it you agree to these terms. The{" "}
          <Link href="/privacy">privacy page</Link> says how personal details are handled.
        </p>
        <p>
          You may use the site for your own practice, study and teaching. Most of it is free. Please don’t misuse it, for example by sending
          false lesson requests or trying to break it.
        </p>
      </Part>

      {accountsOpen && <Part title="Accounts">
        <p>
          You need to be {MIN_AGE} or older to make an account, and to give your real month and year of birth when we ask. Keep your
          password to yourself. You can delete your account at any time. We may close an account that is used to harm the site or
          other people.
        </p>
      </Part>}

      {accountsOpen && <Part title="Membership">
        <ul className="points">
          <li>Membership is optional. Its price and what it includes are on the <Link href="/membership">membership page</Link>.</li>
          <li>If you start with a free trial, you pay when it ends, unless you cancel before then. Each person gets one trial.</li>
          <li>It renews by itself, at the same price, until you cancel. You can cancel at any time from “Manage account”, then “Billing”, then “Manage”, and it lasts until the end of the time you paid for.</li>
          <li>If the price changes, we tell members by email before it affects them.</li>
          <li>If you are under 18, a parent or guardian has to agree before you pay.</li>
          <li>Refunds: <Needed>the refund rule</Needed></li>
        </ul>
      </Part>}

      <Part title="Check what matters to you">
        <p>
          We work to keep the site accurate, but it can be wrong or out of date. Confirm audition lists, dates and rules with the
          organization itself. Adjusting an oboe can damage it, so if you aren’t sure, take it to a repair technician.
        </p>
      </Part>

      <Part title="Sheet music">
        <p>
          The scores and parts shown here come from editions that we believe are in the public domain in the United States, or from
          modern ones whose editors share them under the license named beside them. Each page names its edition. Other countries have other rules, so check yours before you copy or perform from them. Links to
          other sites, such as IMSLP, lead to files we don’t control, and some of those are still under copyright in some countries.
        </p>
        <p>
          If you think something here infringes your copyright, write to <Contact /> and say what it is and where. We will look into
          it promptly and take it down if you are right.
        </p>
      </Part>

      <Part title="Recordings">
        <p>
          Most recordings are played by YouTube, not hosted by us. The few that play from this site are free of copyright. By playing a YouTube video here you agree to be bound by{" "}
          <ExternalLink href="https://www.youtube.com/t/terms">YouTube’s Terms of Service</ExternalLink>.
          Links to Spotify open Spotify’s own site or app.
        </p>
      </Part>

      <Part title="Lessons">
        <ul className="points">
          {owner && teachers.some((t) => t.name === owner) && <li>{owner} runs this site and also teaches here. The next point is about the other teachers.</li>}
          <li>Teachers work for themselves. They are not our employees, and we don’t supervise lessons.</li>
          <li>Asking for a lesson is free and commits you to nothing. The teacher may say no.</li>
          <li>Price, schedule, cancellations and payment are agreed between you and the teacher. We don’t take payments.</li>
          <li>We may earn a fee from a teacher when a student finds them here. You don’t pay it to us.</li>
          <li>We don’t run background checks on teachers. Please check that a teacher is right for you or your child.</li>
        </ul>
        <p>
          A parent or guardian must arrange lessons for anyone under 18, and should be on every message and able to sit in on
          every lesson, online or in person.
        </p>
      </Part>

      <Part title="Credits and ownership">
        <p>
          The oboe photo is by Yamaha Corporation and the 3D oboe by WarderiiK, both under Creative Commons licenses that are
          linked beside them. Yamaha, Howarth, YouTube, Spotify and other names belong to their owners, who don’t endorse
          this site. Our own writing and design belong to us, and you may quote them with a link.
        </p>
      </Part>

      <Part title="Our responsibility">
        <p>
          The site is offered as it is, without promises that it will always work or be free of mistakes. As far as the law allows,
          we are not responsible for losses that come from using it, from other sites it links to, or from lessons arranged
          through it. Nothing here limits rights that the law doesn’t let us limit.
        </p>
        <p>These terms follow the law of <State />.</p>
      </Part>

      <Part title="Changes and contact">
        <p>When these terms change, we change the date at the top. Questions go to <Contact />.</p>
      </Part>
    </LegalPage>
  );
}
