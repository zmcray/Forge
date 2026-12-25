import { DRIVER_LABELS } from "../../utils/lboGrading";

function Choices({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-on-surface mb-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, label]) => (
          <label
            key={id}
            className="min-h-11 px-3 inline-flex items-center gap-2 rounded-lg border border-outline-variant text-sm text-on-surface cursor-pointer hover:bg-surface-container-low has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={name}
              data-lbo-choice={name}
              checked={value === id}
              onChange={() => onChange(id)}
              className="accent-primary w-4 h-4 focus:outline-none"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function VerdictPicker({ hurdle, verdict, onChange }) {
  return (
    <div className="mt-5 pt-5 border-t border-outline-variant/50 space-y-5">
      <Choices
        legend={`Would you do this deal at this price, with a ${hurdle}% IRR hurdle?`}
        name="decision"
        options={[["yes", "Yes, do the deal"], ["no", "No, pass at this price"]]}
        value={verdict.decision}
        onChange={(decision) => onChange({ decision })}
      />
      <Choices
        legend="Which driver moved your equity value the most, up or down?"
        name="driver"
        options={Object.entries(DRIVER_LABELS)}
        value={verdict.driver}
        onChange={(driver) => onChange({ driver })}
      />
    </div>
  );
}
