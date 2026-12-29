import { useState } from 'react';
import { CheckCircle, FileText, XCircle } from '@phosphor-icons/react';
import { Badge, Box, Button, DialogClose, DialogContent, HStack, Text, VStack } from '@sinachi/ui';
import { DetailList, DialogBody, DialogFoot, DialogHead, SubHeading } from './DialogParts';
import { StatusBadge } from '../shared/StatusBadge';
import { isOpenApplication, useAdminStore } from '../../store/adminStore';
import { VERIFICATION_SLA_DAYS } from '../../data/applications';
import { PROVIDER_TYPE_LABEL, type Application } from '../../data/types';
import { APPLICATION_STATUS } from '../../lib/status';
import { daysSince, formatDate, pluralize } from '../../lib/format';
import { focusDialogSurface } from '../../lib/dialog';
import { dangerButtonClass, dangerOutlineClass, dialogContentClass, textareaClass } from '../../lib/styles';

type Mode = 'review' | 'reject' | 'info';

const MODE_COPY: Record<Exclude<Mode, 'review'>, { label: string; placeholder: string; confirm: string }> = {
  reject: {
    label: 'Reason for rejection',
    placeholder: 'For example: the state licence number is not on the ministry register.',
    confirm: 'Reject application',
  },
  info: {
    label: 'What do you need from the applicant?',
    placeholder: 'For example: please upload the renewed superintendent pharmacist licence.',
    confirm: 'Send request',
  },
};

const OUTCOME_COPY: Partial<Record<Application['status'], string>> = {
  approved: 'Approved. The provider is now listed in the directory.',
  rejected: 'Rejected. The applicant has been emailed the reason.',
  info_requested: 'Request sent. The application stays in the open queue.',
};

/** Detail view for one provider application, with the approve / request info / reject decision. */
export function VerificationDialog({ application }: { application: Application }) {
  const setStatus = useAdminStore((s) => s.setApplicationStatus);
  const [mode, setMode] = useState<Mode>('review');
  const [reason, setReason] = useState('');
  const [decided, setDecided] = useState(false);

  const waited = daysSince(application.submittedAt);
  const overdue = application.status === 'pending' && waited > VERIFICATION_SLA_DAYS;
  const open = isOpenApplication(application);
  const matched = application.documents.filter((d) => d.verified).length;

  const [saving, setSaving] = useState(false);
  const decide = async (status: 'approved' | 'rejected' | 'info_requested', note?: string) => {
    setSaving(true);
    const saved = await setStatus(application.id, status, note);
    setSaving(false);
    if (!saved) return;
    setMode('review');
    setReason('');
    setDecided(true);
  };

  return (
    <DialogContent className={dialogContentClass} onOpenAutoFocus={focusDialogSurface}>
      <DialogHead
        title={application.name}
        description={`${PROVIDER_TYPE_LABEL[application.type]} · ${application.detail} · ${application.city}`}
        aside={<StatusBadge {...APPLICATION_STATUS[application.status]} />}
      />

      <DialogBody>
        <DetailList
          items={[
            { label: 'Application', value: <Box as="span" className="tabular-nums">{application.id}</Box> },
            {
              label: 'Submitted',
              value: (
                <HStack as="span" gap={2}>
                  <Box as="span" className="tabular-nums">{formatDate(application.submittedAt)}</Box>
                  <Text as="span" variant="xs" className={overdue ? 'font-medium text-error' : 'text-text-muted'}>
                    {pluralize(waited, 'day')} ago
                  </Text>
                </HStack>
              ),
            },
            { label: 'Contact', value: application.contactName },
            { label: 'Email', value: application.email },
          ]}
        />

        <VStack gap={2}>
          <HStack justify="between">
            <SubHeading>Documents</SubHeading>
            <Text as="span" variant="xs" className="tabular-nums text-text-muted">
              {matched} of {application.documents.length} matched to registry
            </Text>
          </HStack>
          <VStack gap={0} className="divide-y divide-border/60 rounded-lg border border-border/80">
            {application.documents.map((doc) => (
              <HStack key={doc.label} gap={3} px={3} py={2.5}>
                <FileText size={16} aria-hidden className="shrink-0 text-text-muted" />
                <VStack gap={0} className="min-w-0 flex-1">
                  <Text as="span" variant="xs" className="text-text-muted">
                    {doc.label}
                  </Text>
                  <Text as="span" variant="sm" className="truncate font-mono text-[13px] text-foreground">
                    {doc.value}
                  </Text>
                </VStack>
                {doc.verified ? (
                  <Badge variant="success">
                    <CheckCircle size={12} weight="fill" aria-hidden />
                    Matched
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    <XCircle size={12} aria-hidden />
                    Not matched
                  </Badge>
                )}
              </HStack>
            ))}
          </VStack>
        </VStack>

        {application.note && (
          <VStack gap={1} p={3} className="rounded-lg bg-surface-muted/70">
            <Text as="span" variant="xs" className="font-medium text-text-medium">
              Reviewer note
            </Text>
            <Text variant="sm" className="text-text-medium">
              {application.note}
            </Text>
          </VStack>
        )}

        {mode !== 'review' && (
          <VStack gap={1.5}>
            <label htmlFor="decision-reason" className="text-sm font-medium text-foreground">
              {MODE_COPY[mode].label}
            </label>
            <textarea
              id="decision-reason"
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={MODE_COPY[mode].placeholder}
              className={textareaClass}
            />
          </VStack>
        )}
      </DialogBody>

      <DialogFoot start={decided ? OUTCOME_COPY[application.status] : undefined}>
        {!open ? (
          <DialogClose asChild>
            <Button variant="outline" size="sm">
              Done
            </Button>
          </DialogClose>
        ) : mode === 'review' ? (
          <>
            <Button variant="outline" size="sm" className={dangerOutlineClass} onClick={() => setMode('reject')}>
              Reject
            </Button>
            <Button variant="outline" size="sm" onClick={() => setMode('info')}>
              Request info
            </Button>
            <Button size="sm" disabled={saving} onClick={() => void decide('approved')}>
              {saving ? 'Approving…' : 'Approve'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => { setMode('review'); setReason(''); }}>
              Back
            </Button>
            <Button
              size="sm"
              disabled={!reason.trim() || saving}
              className={mode === 'reject' ? dangerButtonClass : undefined}
              onClick={() => void decide(mode === 'reject' ? 'rejected' : 'info_requested', reason)}
            >
              {MODE_COPY[mode].confirm}
            </Button>
          </>
        )}
      </DialogFoot>
    </DialogContent>
  );
}
