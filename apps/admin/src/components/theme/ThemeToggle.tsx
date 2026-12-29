import { Moon, Sun } from '@phosphor-icons/react';
import { useTheme } from 'next-themes';
import { IconButton } from '../shared/IconButton';

/**
 * Icon swap is driven by the `.dark` class (CSS), so the first paint is always
 * correct and no mounted check is needed.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <IconButton
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
    >
      <Sun size={18} className="dark:hidden" aria-hidden />
      <Moon size={18} className="hidden dark:block" aria-hidden />
    </IconButton>
  );
}
