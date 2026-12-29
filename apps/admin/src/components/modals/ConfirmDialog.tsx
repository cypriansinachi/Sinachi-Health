import { useState } from 'react';
import { Button, DialogClose, DialogContent, VStack } from '@sinachi/ui';
import { DialogBody, DialogFoot, DialogHead } from './DialogParts';
import type { ConfirmModalProps } from '../../store/modalStore';
import { dangerButtonClass, dialogContentClass, textareaClass } from '../../lib/styles';

export function ConfirmDialog({ props, onDone }: { props: ConfirmModalProps; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const blocked = Boolean(props.reasonRequired && !reason.trim());

  return (
    <DialogContent className={`${dialogContentClass} max-w-md`}>
      <DialogHead title={props.title} description={props.description} />
      {props.reasonLabel && (
        <DialogBody>
          <VStack gap={1.5}>
            <label htmlFor="confirm-reason" className="text-sm font-medium text-foreground">
              {props.reasonLabel}
            </label>
            <textarea
              id="confirm-reason"
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={textareaClass}
            />
          </VStack>
        </DialogBody>
      )}
      <DialogFoot>
        <DialogClose asChild>
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
        </DialogClose>
        <Button
          size="sm"
          disabled={blocked}
          className={props.tone === 'danger' ? dangerButtonClass : undefined}
          onClick={() => {
            props.onConfirm(reason.trim());
            onDone();
          }}
        >
          {props.confirmLabel}
        </Button>
      </DialogFoot>
    </DialogContent>
  );
}
