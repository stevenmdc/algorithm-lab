import { phases, type Draw } from "../algorithms/types";
import { format } from "./format";

export function DrawValues({ draw }: { draw: Draw }) {
  return (
    <div className="draw-values">
      {phases.map((pool) => (
        <span className="draw-group" key={pool}>
          <span className="sr-only">
            {pool === "numbers" ? "Numéros" : "Étoiles"}
          </span>
          {draw[pool].map((value) => (
            <span
              className={pool === "numbers" ? "draw-number" : "draw-star"}
              key={value}
            >
              {format(value)}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
