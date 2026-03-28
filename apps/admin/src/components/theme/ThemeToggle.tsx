import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useThemeStore } from "../../store/themeStore";
import { useEffect } from "react";
import { Button } from "@sinachi/ui";

export function ThemeToggle() {
  const { setTheme: setNextTheme, theme: nextTheme } = useTheme();
  const { setTheme: setStoreTheme, theme: storeTheme } = useThemeStore();

  // Sync state between Zustand and next-themes (Admin specific)
  useEffect(() => {
     if (storeTheme !== nextTheme) {
        setNextTheme(storeTheme);
     }
  }, [storeTheme, nextTheme, setNextTheme]);

  return (
    <Button
      onClick={() => setStoreTheme(storeTheme === "light" ? "dark" : "light")}
      className="w-10 h-10 p-2 flex items-center justify-center rounded-full bg-card hover:bg-muted border border-border"
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
