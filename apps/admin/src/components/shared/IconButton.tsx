import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Flex, cn } from '@sinachi/ui';

/** Square 36px icon-only button. Always pass an aria-label. */
export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, type = 'button', ...props }, ref) => (
    <Flex
      asChild
      align="center"
      justify="center"
      className={cn(
        'relative size-9 shrink-0 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:bg-surface-muted',
        className,
      )}
    >
      <button ref={ref} type={type} {...props}>
        {children}
      </button>
    </Flex>
  ),
);
IconButton.displayName = 'IconButton';
