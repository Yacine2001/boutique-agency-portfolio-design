"use client";

import { Moon, Sun } from "lucide-react";
import type { Lang, Theme } from "@/lib/data";
import { T } from "@/lib/data";

export function ThemeToggle({ theme, onToggle, lang = "fr" }: { theme: Theme; onToggle: () => void; lang?: Lang }) {
  const label = theme === "dark" ? T[lang].themeToLight : T[lang].themeToDark;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      aria-pressed={theme === "dark"}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)] bg-[var(--surface)] text-[color:var(--muted)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
