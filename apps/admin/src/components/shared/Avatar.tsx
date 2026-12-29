import { Robot } from '@phosphor-icons/react';
import { Flex, cn } from '@sinachi/ui';
import { initials } from '../../lib/format';

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md'; className?: string }) {
  return (
    <Flex
      align="center"
      justify="center"
      aria-hidden
      className={cn(
        'shrink-0 rounded-full bg-surface-muted font-medium text-text-medium',
        size === 'sm' ? 'size-7 text-[11px]' : 'size-8 text-xs',
        className,
      )}
    >
      {initials(name)}
    </Flex>
  );
}

/** Avatar for audit entries: automated actions get a neutral icon instead of initials. */
export function ActorAvatar({ actor }: { actor: string }) {
  if (actor !== 'System') return <Avatar name={actor} size="sm" />;
  return (
    <Flex align="center" justify="center" aria-hidden className="size-7 shrink-0 rounded-full bg-surface-muted text-text-muted">
      <Robot size={14} />
    </Flex>
  );
}
