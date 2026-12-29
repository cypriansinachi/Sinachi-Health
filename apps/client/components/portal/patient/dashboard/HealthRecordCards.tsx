'use client';

import { Flask, Heartbeat } from '@phosphor-icons/react';
import { Button, Flex, Text } from '@sinachi/ui';
import type { LabResult } from '@/lib/portal/types';
import { EmptyHint, ListGroup, ListRow, SectionCard, StatusBadge, type Tone } from '../../shared/PortalKit';

const resultStatus: Record<LabResult['status'], { label: string; tone: Tone }> = {
  normal: { label: 'Normal', tone: 'success' },
  borderline: { label: 'Borderline', tone: 'warning' },
  abnormal: { label: 'Out of range', tone: 'error' },
  improving: { label: 'Improving', tone: 'info' },
};

export function RecentResultsCard({ results, onOpen }: { results: LabResult[]; onOpen: () => void }) {
  return (
    <SectionCard
      title="Recent results"
      description="Reviewed by your care team"
      flush
      className="h-full"
      action={
        <Button variant="link" size="xs" onClick={onOpen}>
          All records
        </Button>
      }
    >
      {results.length === 0 ? (
        <EmptyHint>No results yet. They will appear here once your lab shares them.</EmptyHint>
      ) : (
        <ListGroup>
          {results.map((result) => {
            const status = resultStatus[result.status];
            const Icon = result.title.includes('ECG') ? Heartbeat : Flask;
            return (
              <ListRow
                key={result.id}
                onClick={onOpen}
                leading={
                  <Flex align="center" justify="center" className="size-9 shrink-0 rounded-lg border border-border/70 text-text-muted">
                    <Icon size={18} aria-hidden />
                  </Flex>
                }
                title={result.title}
                subtitle={result.summary}
                trailing={
                  <>
                    <Text as="span" variant="caption" className="hidden font-normal tabular-nums md:inline">
                      {result.date}
                    </Text>
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                  </>
                }
              />
            );
          })}
        </ListGroup>
      )}
    </SectionCard>
  );
}
