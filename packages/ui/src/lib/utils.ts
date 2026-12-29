import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's built-in scale. Our theme adds custom
 * font sizes (`text-9xs`, `text-micro`, `text-2xs`); without registering them,
 * twMerge treats e.g. `text-micro` as a text *color* and silently drops it when
 * a real color like `text-green-600` appears later in the same class list.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["9xs", "micro", "2xs"],
    },
  },
});

/**
 * Utility function to merge tailwind classes gracefully.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
