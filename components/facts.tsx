import { Fragment, type ReactNode } from "react";

export function Facts({ rows }: { rows: [label: string, value: ReactNode][] }) {
  const known = rows.filter(([, value]) => value);
  if (!known.length) return null;
  return (
    <dl>
      {known.map(([label, value], i) => (
        <Fragment key={i}><dt>{label}</dt><dd>{value}</dd></Fragment>
      ))}
    </dl>
  );
}
