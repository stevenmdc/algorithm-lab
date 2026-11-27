import { ChevronDown, Workflow } from "lucide-react";
import { methods } from "../algorithms/registry";
import type { MethodId } from "../algorithms/types";

export function AlgorithmSelect({
  active,
  onChange,
  panelId,
}: {
  active: MethodId;
  onChange: (id: MethodId) => void;
  panelId: string;
}) {
  return (
    <div className="algorithm-select">
      <select
        aria-label="Algorithme"
        aria-controls={panelId}
        value={active}
        onChange={(event) => {
          const method = methods.find(({ id }) => id === event.target.value);
          if (method) onChange(method.id);
        }}
      >
        {methods.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      <Workflow className="select-symbol" size={17} aria-hidden="true" />
      <ChevronDown className="select-chevron" size={16} aria-hidden="true" />
    </div>
  );
}
