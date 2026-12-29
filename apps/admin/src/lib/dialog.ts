/**
 * Radix moves focus to the first tabbable element on open, which paints a focus
 * ring on a destructive button. Focus the dialog surface instead: the focus trap
 * stays active and Tab still reaches every control.
 */
export function focusDialogSurface(event: Event) {
  event.preventDefault();
  (event.currentTarget as HTMLElement | null)?.focus();
}
