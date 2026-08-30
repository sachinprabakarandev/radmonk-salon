"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const THEME_KEY = "salon.theme";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.classList.remove("dark");
  document.documentElement.dataset.theme = "light";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme("light");
    applyTheme("light");
    window.localStorage.setItem(THEME_KEY, "light");
  }, []);

  function toggleTheme() {
    setTheme("light");
    applyTheme("light");
    window.localStorage.setItem(THEME_KEY, "light");
  }

  const isDark = theme === "dark";

  return (
    <button
      aria-label="Red and white theme is active"
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-neon/20 bg-porcelain text-ink shadow-neon transition hover:-translate-y-0.5 hover:border-neon hover:text-plasma ${className}`}
      onClick={toggleTheme}
      type="button"
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
