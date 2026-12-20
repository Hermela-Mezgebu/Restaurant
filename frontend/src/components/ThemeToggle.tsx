"use client";

import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const saved = localStorage.getItem("restaurant-theme") as Theme | null;

    if (saved === "dark" || saved === "light") {
      setTheme(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
      return;
    }

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    const initial: Theme = prefersDark ? "dark" : "light";

    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";

    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("restaurant-theme", next);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        mounted
          ? theme === "light"
            ? "Switch to dark mode"
            : "Switch to light mode"
          : "Change color theme"
      }
      title={
        mounted
          ? theme === "light"
            ? "Dark mode"
            : "Light mode"
          : "Change theme"
      }
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text-secondary shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-secondary hover:bg-surface-muted hover:text-brand-secondary-hover hover:shadow-md dark:border-border dark:bg-surface dark:text-text-secondary dark:hover:border-brand-secondary dark:hover:bg-page/40 dark:hover:text-brand-secondary"
    >
      {mounted && theme === "dark" ? (
        <FiSun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <FiMoon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
