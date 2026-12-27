"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";

export type Filter<T> = {
  name: string;
  label: string;
  all: string;
  options: { value: string; label: string }[];
  test: (item: T, value: string) => boolean;
  /** Shows the choices side by side instead of in a menu. */
  buttons?: boolean;
};

type Props<T> = {
  items: T[];
  filters: Filter<T>[];
  search: (item: T, query: string) => boolean;
  children: (items: T[]) => ReactNode;
};

/** A search box and filters above a list. The choices live in the address, so a filtered list can be shared. */
export function Browse<T>(props: Props<T>) {
  return (
    <section className="band">
      <Suspense fallback={<BrowseList {...props} params={new URLSearchParams()} />}>
        <BrowseFromAddress {...props} />
      </Suspense>
    </section>
  );
}

function BrowseFromAddress<T>(props: Props<T>) {
  return <BrowseList {...props} params={useSearchParams()} />;
}

function setParams(params: URLSearchParams) {
  const query = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
}

function BrowseList<T>({ items, filters, search, children, params }: Props<T> & { params: URLSearchParams }) {
  const form = useRef<HTMLFormElement>(null);
  const query = params.get("q") ?? "";
  const active = !!query || filters.some((f) => params.get(f.name));
  const found = items.filter(
    (item) =>
      (!query || search(item, query)) &&
      filters.every((f) => !params.get(f.name) || f.test(item, params.get(f.name)!)),
  );

  // Following a link here can change the filters. The field being typed in is always ahead of the address.
  useEffect(() => {
    for (const field of form.current!.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")) {
      if (field.type === "radio") (field as HTMLInputElement).checked = field.value === (params.get(field.name) ?? "");
      else if (field !== document.activeElement) field.value = params.get(field.name) ?? "";
    }
  }, [params]);

  const update = () => {
    const next = new URLSearchParams();
    for (const [name, value] of new FormData(form.current!)) if (String(value).trim()) next.set(name, String(value).trim());
    setParams(next);
  };

  return (
    <>
      <form className="tools" ref={form} role="search" onChange={update} onSubmit={(e) => e.preventDefault()}>
        <div className="field wide">
          <label>Search<input type="search" name="q" defaultValue={query} autoComplete="off" /></label>
        </div>
        {filters.map((f) => f.buttons ? (
          <fieldset className="choices" key={f.name}>
            <legend>{f.label}</legend>
            {[{ value: "", label: f.all }, ...f.options].map((o) => (
              <label key={o.value}>
                <input type="radio" name={f.name} value={o.value} defaultChecked={o.value === (params.get(f.name) ?? "")} />
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <div className="field" key={f.name}>
            <label>
              {f.label}
              <select name={f.name} defaultValue={params.get(f.name) ?? ""}>
                <option value="">{f.all}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          </div>
        ))}
      </form>
      <div className="count">
        <span role="status">{found.length} of {items.length}</span>
        {active && <button type="button" onClick={() => setParams(new URLSearchParams())}>Clear filters</button>}
      </div>
      {found.length ? children(found) : <p className="empty">Nothing matches these filters.</p>}
    </>
  );
}
