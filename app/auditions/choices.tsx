type Props<T extends string> = { legend: string; options: { value: T; label: string }[]; /** Nothing, until the player has answered. */ value?: T; onChoose: (value: T) => void };

export function Choices<T extends string>({ legend, options, value, onChoose }: Props<T>) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={legend} value={o.value} checked={o.value === value} onChange={() => onChoose(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
