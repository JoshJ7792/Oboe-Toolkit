import Image from "next/image";
import { firstName } from "@/lib/format";
import type { Teacher } from "@/lib/types";

/** On a draft, marks what the teacher still has to send. A published page just leaves the spot out. */
export function Needed({ teacher, children }: { teacher: Teacher; children: string }) {
  return teacher.draft ? <span className="needed">Needed from {firstName(teacher.name)}: {children}</span> : null;
}

export function TeacherPhoto({ teacher, sizes }: { teacher: Teacher; sizes: string }) {
  return (
    <div className="portrait">
      {teacher.photo
        ? <Image src={`/${teacher.photo}`} alt={teacher.photoAlt ?? ""} fill sizes={sizes} />
        : <Needed teacher={teacher}>a photo</Needed>}
    </div>
  );
}
