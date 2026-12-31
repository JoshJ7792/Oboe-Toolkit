"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { hideKeyboard } from "@/lib/scroll";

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
  /** Other orders for the list, beside its usual one. The chosen one is passed to `children`. */
  sort?: { usual: string; options: Filter<T>["options"] };
  search: (item: T, query: string) => boolean;
  children: (items: T[], sort: string) => ReactNode;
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

type ChoicesProps = { name: string; label: string; options: { value: string; label: string }[]; chosen: string };

function Choices({ name, label, options, chosen }: ChoicesProps) {
  return (
    <fieldset className="choices">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={name} value={o.value} defaultChecked={o.value === chosen} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function BrowseFromAddress<T>(props: Props<T>) {
  return <BrowseList {...props} params={useSearchParams()} />;
}

function setParams(params: URLSearchParams) {
  const query = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
}

function BrowseList<T>({ items, filters, sort, search, children, params }: Props<T> & { params: URLSearchParams }) {
  const form = useRef<HTMLFormElement>(null);
  const query = params.get("q") ?? "";
  const order = params.get("sort") ?? "";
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
      <form className="tools" ref={form} role="search" onChange={update} onSubmit={(e) => { e.preventDefault(); hideKeyboard(); }}>
        <div className="field wide">
          <label>Search<input type="search" name="q" defaultValue={query} autoComplete="off" /></label>
        </div>
        {filters.map((f) => f.buttons ? (
          <Choices key={f.name} name={f.name} label={f.label} options={[{ value: "", label: f.all }, ...f.options]} chosen={params.get(f.name) ?? ""} />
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
        {sort && <Choices name="sort" label="Sort by" options={[{ value: "", label: sort.usual }, ...sort.options]} chosen={order} />}
      </form>
      <div className="count">
        <span role="status">{found.length} of {items.length}</span>
        {active && <button type="button" onClick={() => setParams(new URLSearchParams(order && { sort: order }))}>Clear filters</button>}
      </div>
      {found.length ? children(found, order) : <p className="empty">Nothing matches these filters.</p>}
    </>
  );
}
