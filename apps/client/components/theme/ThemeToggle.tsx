"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useThemeStore } from "../../store/themeStore";
import { useEffect, useState } from "react";

/**
 * 🌓 Brand-Unified Pill Toggle
 * ----------------------------
 */
export function ThemeToggle() {
  const { setTheme: setNextTheme, resolvedTheme } = useTheme();
  const { setTheme: setStoreTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!mounted) return <div className="w-14 h-8 bg-zinc-200 dark:bg-zinc-800/50 rounded-full animate-pulse opacity-40" />;

  const isDark = resolvedTheme === "dark";

  const toggleTheme = () => {
    const nextValue = isDark ? "light" : "dark";
    setNextTheme(nextValue);
    setStoreTheme(nextValue);
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`relative w-14 h-8 rounded-full transition-all duration-300 flex items-center p-1 group overflow-hidden ${
        isDark ? 'bg-zinc-800/80 border-zinc-700/50' : 'bg-zinc-100 border-zinc-200'
      } border shadow-sm ring-brand-primary/0 focus:ring-4 focus:ring-brand-primary/10`}
    >
      <div 
        className={`absolute w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl z-20 ${
          isDark 
            ? 'translate-x-[1.375rem] bg-brand-primary text-white shadow-brand-primary/20' 
            : 'translate-x-0 bg-orange-400 text-white shadow-orange-500/20'
        }`}
      >
        {isDark ? (
          <Moon size={13} strokeWidth={2.5} className="animate-in fade-in zoom-in duration-300 transform rotate-12" />
        ) : (
          <Sun size={13} strokeWidth={2.5} className="animate-in fade-in zoom-in duration-300" />
        )}
      </div>

      <div className="flex w-full justify-between items-center px-2 opacity-30 group-hover:opacity-60 transition-opacity">
        <Sun size={10} className={isDark ? 'invisible' : 'visible text-orange-600'} />
        <Moon size={10} className={isDark ? 'visible text-brand-primary' : 'invisible'} />
      </div>

      <div className={`absolute inset-0 bg-gradient-to-r ${isDark ? 'from-brand-primary/5' : 'from-orange-400/5'} to-transparent pointer-events-none`} />
    </button>
  );
}
