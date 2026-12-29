import { Dialog } from '@sinachi/ui';
import { useMatch } from 'react-router';
import { useCloseDetail } from '../../lib/params';
import { useAdminStore } from '../../store/adminStore';
import { useModalStore } from '../../store/modalStore';
import { VerificationDialog } from './VerificationDialog';
import { ProviderDialog } from './ProviderDialog';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * Renders every dialog in the app.
 * - Detail dialogs (`/verifications/:id`, `/providers/:id`) are deep-linkable and close with Back.
 * - Confirmations are a transient stack in the modal store.
 * The SPA renders on the client only, so no mounted guard is needed.
 */
export function ModalManager() {
  const applicationId = useMatch('/verifications/:applicationId')?.params.applicationId;
  const providerId = useMatch('/providers/:providerId')?.params.providerId;
  const closeDetail = useCloseDetail();
  const application = useAdminStore((s) => s.applications.find((a) => a.id === applicationId));
  const provider = useAdminStore((s) => s.providers.find((p) => p.id === providerId));
  const stack = useModalStore((s) => s.stack);
  const closeModal = useModalStore((s) => s.closeModal);

  return (
    <>
      {application && (
        <Dialog open onOpenChange={(open) => !open && closeDetail('verifications')}>
          <VerificationDialog key={application.id} application={application} />
        </Dialog>
      )}

      {provider && (
        <Dialog open onOpenChange={(open) => !open && closeDetail('providers')}>
          <ProviderDialog provider={provider} />
        </Dialog>
      )}

      {stack.map((instance) => (
        <Dialog key={instance.id} open onOpenChange={(open) => !open && closeModal(instance.id)}>
          <ConfirmDialog props={instance.props} onDone={() => closeModal(instance.id)} />
        </Dialog>
      ))}
    </>
  );
}
