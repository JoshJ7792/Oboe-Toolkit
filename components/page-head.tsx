import type { ReactNode } from "react";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="head band">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </section>
  );
}
