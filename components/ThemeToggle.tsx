"use client";

import { IconMoon, IconSun } from "./icons";

// Stateless: the icon shown is driven purely by the `.dark` class (set before
// paint by ThemeScript), so there's no hydration mismatch and no effect needed.
export default function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* storage unavailable — fall back to in-memory only */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle theme"
      className="grid size-9 place-items-center rounded-md border border-border text-muted transition hover:bg-surface hover:text-foreground"
    >
      <IconMoon className="size-5 dark:hidden" />
      <IconSun className="hidden size-5 dark:block" />
    </button>
  );
}
