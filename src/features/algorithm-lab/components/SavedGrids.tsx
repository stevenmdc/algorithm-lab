import { useEffect, useState } from "react";
import { methods } from "../algorithms/registry";
import type { SavedGrid } from "../algorithms/types";
import { DrawValues } from "./DrawValues";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
});

type ArchiveState =
  | { status: "loading" | "error" }
  | { status: "ready"; grids: SavedGrid[] };

export function SavedGrids({ revision }: { revision: number }) {
  const [archive, setArchive] = useState<ArchiveState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/results", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load saved grids");
        const grids: SavedGrid[] = await response.json();
        if (!controller.signal.aborted) setArchive({ status: "ready", grids });
      } catch {
        if (!controller.signal.aborted) setArchive({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [revision, attempt]);

  return (
    <main className="workspace draw-archive saved-grids">
      <h1>Grilles générées</h1>
      {archive.status === "loading" && <p role="status">Chargement des grilles…</p>}
      {archive.status === "error" && (
        <div className="saved-grids-error">
          <p role="alert">Impossible de charger les grilles enregistrées.</p>
          <button
            type="button"
            className="draw-more"
            onClick={() => {
              setArchive({ status: "loading" });
              setAttempt(attempt + 1);
            }}
          >
            Réessayer
          </button>
        </div>
      )}
      {archive.status === "ready" && (
        archive.grids.length === 0 ? (
          <p>Aucune grille enregistrée. Génère une grille dans le laboratoire pour la retrouver ici.</p>
        ) : (
          <ol className="draw-list" role="list" aria-label="Grilles enregistrées">
            {archive.grids.map((grid) => (
              <li className="draw-row saved-grid" key={grid.id}>
                <div className="saved-grid-meta">
                  <strong>
                    {methods.find((method) => method.id === grid.method)?.label ?? grid.method}
                  </strong>
                  <time dateTime={grid.generatedAt}>
                    {dateFormat.format(new Date(grid.generatedAt))}
                  </time>
                </div>
                <DrawValues draw={grid} />
              </li>
            ))}
          </ol>
        )
      )}
    </main>
  );
}
