import { Suspense } from "react";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { PlayButton } from "@/components/play-button";
import { firstName } from "@/lib/format";
import { studentsAt, waysToMeet } from "@/lib/lesson-request";
import type { Teacher } from "@/lib/types";
import { AskButton } from "./ask-button";
import { Needed, TeacherPhoto } from "./portrait";
import { RequestForm, RequestFormFromAddress } from "./request-form";
import "./lessons.css";

export function Profile({ teacher: t, open, testing }: { teacher: Teacher; open: boolean; testing?: boolean }) {
  const name = firstName(t.name);
  const places = [t.online && "Online", ...(t.areas ?? [])].filter(Boolean).join(", ");
  return (
    <>
      <section className="head band teacher-head">
        <div>
          {testing
            ? <p className="draft-note">Testing. Requests go to your test address, not to {name}.</p>
            : t.draft && <p className="draft-note">Draft. Only a preview shows this page, and its form sends nothing.</p>}
          <h1>{t.name}</h1>
          <p className="by">{t.headline ?? <Needed teacher={t}>a one-line introduction</Needed>}</p>
          {t.summary && <p>{t.summary}</p>}
          <p className="price">{t.price ?? <Needed teacher={t}>price and lesson length</Needed>}</p>
          {t.firstLesson && <p>{t.firstLesson}</p>}
          {open && <p><AskButton>Ask {name} for a lesson</AskButton></p>}
        </div>
        <TeacherPhoto teacher={t} sizes="(max-width: 700px) 100vw, 380px" />
      </section>
      <section className="band">
        <div className="detail">
          <div className="stackv">
            <div className="block prose">
              <h2>About {name}</h2>
              {t.about?.map((p) => <p key={p}>{p}</p>) ?? <p><Needed teacher={t}>a short bio</Needed></p>}
            </div>
            {(t.teaching || t.draft) && (
              <div className="block prose">
                <h2>How {name} teaches</h2>
                {t.teaching?.map((p) => <p key={p}>{p}</p>) ?? <p><Needed teacher={t}>approach to teaching</Needed></p>}
              </div>
            )}
            {(t.clipUrl || t.draft) && (
              <div className="block">
                <h2>Hear {name} play</h2>
                {t.clipUrl ? (
                  <div className="links">
                    <PlayButton track={{ title: t.clipTitle ?? t.name, detail: t.name, href: `/lessons/${t.id}`, recording: { performers: t.name, url: t.clipUrl } }} />
                    <ExternalLink href={t.clipUrl}>{t.clipTitle ?? "Open the recording"}</ExternalLink>
                  </div>
                ) : <p><Needed teacher={t}>a link to one short recording</Needed></p>}
              </div>
            )}
            {t.background && (
              <div className="block">
                <h2>Training and experience</h2>
                <ul className="points">{t.background.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            )}
          </div>
          <div className="block">
            <h2>The lessons</h2>
            <Facts
              rows={[
                ["Good for", (t.levels && studentsAt(t.levels)) ?? (t.draft && <Needed teacher={t}>ages and levels</Needed>)],
                ["Covers", t.helpsWith?.join(", ") ?? (t.draft && <Needed teacher={t}>strongest topics</Needed>)],
                ["Where", [places, t.areaNote].filter(Boolean).join(". ")],
                ["Reeds", t.sellsReeds ? `${name} sells reeds to students` : t.sellsReeds === undefined && t.draft && <Needed teacher={t}>whether students can buy reeds</Needed>],
                ["When", t.availability ?? (t.draft && <Needed teacher={t}>days, times and time zone</Needed>)],
              ]}
            />
          </div>
        </div>
      </section>
      <section className="band ask-band" id="ask" tabIndex={-1}>
        <div className="detail">
          <div>
            <h2>Ask {name} for a lesson</h2>
            {open ? (
              <Suspense fallback={<RequestForm teacherId={t.id} teacher={name} ways={waysToMeet(t)} />}>
                <RequestFormFromAddress teacherId={t.id} teacher={name} ways={waysToMeet(t)} />
              </Suspense>
            ) : <p>{name} isn’t taking requests here yet. Please check back soon.</p>}
          </div>
          {open && <HowItWorks teacher={name} />}
        </div>
      </section>
    </>
  );
}

export function HowItWorks({ teacher = "the teacher" }: { teacher?: string }) {
  return (
    <div>
      <h2>What happens next</h2>
      <ol className="steps">
        <li><b>You send a request.</b> It takes about two minutes, and you don’t need an account.</li>
        <li><b>You hear back by email.</b> You and {teacher} agree on a time and how to meet.</li>
        <li><b>You have the lesson.</b> You pay {teacher} directly. This site doesn’t take payments.</li>
      </ol>
    </div>
  );
}
