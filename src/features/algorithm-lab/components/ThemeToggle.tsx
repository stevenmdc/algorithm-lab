"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const darkPreference = "(prefers-color-scheme: dark)";

function isDark() {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === "dark" : window.matchMedia(darkPreference).matches;
}

function subscribe(onChange: () => void) {
  const preference = window.matchMedia(darkPreference);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  preference.addEventListener("change", onChange);

  return () => {
    observer.disconnect();
    preference.removeEventListener("change", onChange);
  };
}

function toggleTheme() {
  const theme = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("algorithm-lab-theme", theme);
  } catch {
    // The theme still works for the current page if storage is unavailable.
  }
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Mode sombre"
      aria-pressed={dark}
      title={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      onClick={toggleTheme}
    >
      {dark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}
