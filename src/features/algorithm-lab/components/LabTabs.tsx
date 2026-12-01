"use client";

import { Layers } from "lucide-react";
import { useId, useReducer, useState, type KeyboardEvent } from "react";
import type { HistoricalDraw } from "../history";
import { AlgorithmLab } from "./AlgorithmLab";
import { DrawArchive } from "./DrawArchive";
import { SavedGrids } from "./SavedGrids";
import { ThemeToggle } from "./ThemeToggle";
import { Trends } from "./Trends";

const tabs = [
  { id: "lab", label: "Laboratoire" },
  { id: "results", label: "Résultats" },
  { id: "trends", label: "Tendance" },
  { id: "saved", label: "Grilles générées" },
] as const;

export function LabTabs({ history }: { history: readonly HistoricalDraw[] }) {
  const id = useId();
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("lab");
  const [savedRevision, markGridSaved] = useReducer(
    (revision: number) => revision + 1,
    0,
  );

  function navigateTabs(event: KeyboardEvent<HTMLDivElement>) {
    let next: number;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const index = tabs.findIndex((tab) => tab.id === active);
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        next = (index + direction + tabs.length) % tabs.length;
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    setActive(tabs[next].id);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]");
    buttons[next]?.focus();
  }

  return (
    <>
      <header className="masthead">
        <div className="mast-inner">
          <div className="brand">
            <span className="brand-symbol">
              <Layers aria-hidden="true" />
            </span>
            Algorithm Lab
          </div>
          <div
            className="mast-tabs"
            role="tablist"
            aria-label="Vues"
            onKeyDown={navigateTabs}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${id}-${tab.id}-tab`}
                aria-controls={`${id}-${tab.id}-panel`}
                aria-selected={active === tab.id}
                tabIndex={active === tab.id ? 0 : -1}
                onClick={() => setActive(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <ThemeToggle />
        </div>
      </header>
      <div
        role="tabpanel"
        id={`${id}-lab-panel`}
        aria-labelledby={`${id}-lab-tab`}
        hidden={active !== "lab"}
      >
        <AlgorithmLab history={history} onGridSaved={markGridSaved} />
      </div>
      <div
        role="tabpanel"
        id={`${id}-results-panel`}
        aria-labelledby={`${id}-results-tab`}
        hidden={active !== "results"}
        tabIndex={0}
      >
        <DrawArchive history={history} active={active === "results"} />
      </div>
      <div
        role="tabpanel"
        id={`${id}-trends-panel`}
        aria-labelledby={`${id}-trends-tab`}
        hidden={active !== "trends"}
        tabIndex={0}
      >
        <Trends history={history} />
      </div>
      <div
        role="tabpanel"
        id={`${id}-saved-panel`}
        aria-labelledby={`${id}-saved-tab`}
        hidden={active !== "saved"}
        tabIndex={0}
      >
        {active === "saved" && <SavedGrids revision={savedRevision} />}
      </div>
    </>
  );
}
