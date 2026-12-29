import { useAdminStore } from '../store/adminStore';
import { useModalStore } from '../store/modalStore';
import type { Provider } from '../data/types';

/** Suspension goes through a confirmation dialog; reactivation is immediate. */
export function useProviderActions() {
  const setProviderStatus = useAdminStore((s) => s.setProviderStatus);
  const openConfirm = useModalStore((s) => s.openConfirm);
  return {
    suspend: (provider: Provider) =>
      openConfirm({
        title: `Suspend ${provider.name}?`,
        description:
          'Patients will no longer be able to book or pay this provider. Existing appointments stay visible to both sides.',
        confirmLabel: 'Suspend provider',
        tone: 'danger',
        reasonLabel: 'Reason (shared with the provider)',
        reasonRequired: true,
        onConfirm: () => setProviderStatus(provider.id, 'suspended'),
      }),
    reactivate: (provider: Provider) => setProviderStatus(provider.id, 'active'),
  };
}

