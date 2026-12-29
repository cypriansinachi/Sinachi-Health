import { useEffect } from 'react';
import { X } from '@phosphor-icons/react';
import { HStack, Text } from '@sinachi/ui';
import { useAdminStore } from '../../store/adminStore';

/** Bottom-right notice for a save the server rejected. Clears itself after a few seconds. */
export function ErrorToast() {
  const message = useAdminStore((s) => s.actionError);
  const dismiss = useAdminStore((s) => s.dismissError);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(dismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [message, dismiss]);

  if (!message) return null;
  return (
    <HStack
      role="alert"
      gap={3}
      pl={4}
      pr={2}
      py={2}
      className="fixed bottom-4 right-4 z-[230] max-w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-error/30 bg-surface shadow-premium"
    >
      <Text as="span" variant="sm" className="min-w-0 flex-1 text-foreground">
        {message}
      </Text>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-foreground"
      >
        <X size={16} />
      </button>
    </HStack>
  );
}
