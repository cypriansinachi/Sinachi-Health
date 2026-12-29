import { describe, expect, it } from 'vitest';
import { cn } from '@sinachi/ui';

describe('cn (tailwind-merge with Sinachi theme scale)', () => {
  it('keeps custom font sizes when a text colour follows', () => {
    expect(cn('text-micro font-black text-green-600')).toBe('text-micro font-black text-green-600');
    expect(cn('text-2xs text-brand-primary')).toBe('text-2xs text-brand-primary');
    expect(cn('text-9xs text-white')).toBe('text-9xs text-white');
  });

  it('still resolves conflicts between font sizes', () => {
    expect(cn('text-xs', 'text-micro')).toBe('text-micro');
    expect(cn('text-micro', 'text-sm')).toBe('text-sm');
  });

  it('still resolves conflicts between text colours', () => {
    expect(cn('text-text-muted', 'text-error')).toBe('text-error');
  });
});
