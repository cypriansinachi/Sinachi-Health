import { Box, Button, DialogClose, DialogContent } from '@sinachi/ui';
import { DetailList, DialogBody, DialogFoot, DialogHead } from './DialogParts';
import { StatusBadge } from '../shared/StatusBadge';
import { Rating } from '../shared/Rating';
import { useProviderActions } from '../../hooks/useProviderActions';
import { PROVIDER_TYPE_LABEL, type Provider } from '../../data/types';
import { PROVIDER_STATUS } from '../../lib/status';
import { formatDate, groupThousands } from '../../lib/format';
import { focusDialogSurface } from '../../lib/dialog';
import { dangerOutlineClass, dialogContentClass } from '../../lib/styles';

const VOLUME_LABEL: Record<Provider['type'], string> = {
  doctor: 'consultations',
  hospital: 'consultations',
  pharmacy: 'orders',
  diagnostic: 'tests',
};

export function ProviderDialog({ provider }: { provider: Provider }) {
  const { suspend, reactivate } = useProviderActions();

  return (
    <DialogContent className={dialogContentClass} onOpenAutoFocus={focusDialogSurface}>
      <DialogHead
        title={provider.name}
        description={`${PROVIDER_TYPE_LABEL[provider.type]} · ${provider.detail} · ${provider.city}`}
        aside={<StatusBadge {...PROVIDER_STATUS[provider.status]} />}
      />
      <DialogBody>
        <DetailList
          items={[
            { label: 'Provider ID', value: <Box as="span" className="tabular-nums">{provider.id}</Box> },
            { label: 'Joined', value: <Box as="span" className="tabular-nums">{formatDate(provider.joinedAt)}</Box> },
            { label: 'Rating', value: <Rating provider={provider} /> },
            {
              label: 'Last 30 days',
              value: (
                <Box as="span" className="tabular-nums">
                  {groupThousands(provider.volume30d)} {VOLUME_LABEL[provider.type]}
                </Box>
              ),
            },
            { label: 'Email', value: provider.email },
            { label: 'City', value: provider.city },
          ]}
        />
      </DialogBody>
      <DialogFoot
        start={provider.status === 'suspended' ? 'Hidden from search and booking while suspended.' : undefined}
      >
        {provider.status === 'active' ? (
          <Button variant="outline" size="sm" className={dangerOutlineClass} onClick={() => suspend(provider)}>
            Suspend
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={() => reactivate(provider)}>
            Reactivate
          </Button>
        )}
        <DialogClose asChild>
          <Button size="sm">Done</Button>
        </DialogClose>
      </DialogFoot>
    </DialogContent>
  );
}
