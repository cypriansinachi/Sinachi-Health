"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@sinachi/ui";
import { useThemeStore } from "../../store/themeStore";

/** Quiet icon button that flips between light and dark. Matches the other header controls (size-9). */
export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme: setNextTheme, resolvedTheme } = useTheme();
  const { setTheme: setStoreTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        setNextTheme(next);
        setStoreTheme(next);
      }}
      aria-label={`Switch to ${next} mode`}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30",
        className,
      )}
    >
      {mounted ? isDark ? <Sun size={18} /> : <Moon size={18} /> : <span className="size-[18px]" />}
    </button>
  );
}
