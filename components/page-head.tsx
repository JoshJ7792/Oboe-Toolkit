import type { ReactNode } from "react";
import { Rings } from "./rings";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="head band ringed">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
      <Rings />
    </section>
  );
}
