import { Badge } from '@sinachi/ui';
import type { BadgeVariant } from '../../lib/status';

export function StatusBadge({ label, variant }: { label: string; variant: BadgeVariant }) {
  return <Badge variant={variant}>{label}</Badge>;
}
