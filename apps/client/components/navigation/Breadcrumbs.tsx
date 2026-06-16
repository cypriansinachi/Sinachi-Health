"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { CaretRight } from '@phosphor-icons/react';
import { Text, HStack } from '@sinachi/ui';
import { PERSONA_CONFIG, type Persona, isPersona, isSharedPortalSegment } from '@/types/portal';

const SEGMENT_LABELS: Record<string, string> = {
  settings: 'Settings',
  profile: 'Profile',
  help: 'Help Center',
  ai: 'Sinachi AI',
  appointments: 'Appointments',
  marketplace: 'Care Market',
  providers: 'Find Provider',
  ncds: 'NCD Care',
  tribe: 'Sinachi Tribe',
  prescriptions: 'Prescriptions',
  records: 'Records',
  messages: 'Messages',
  wallet: 'Wallet',
  analytics: 'Analytics',
  history: 'History',
  reports: 'Reports',
};

function labelForSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  return segment
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getPersonaHome(persona: Persona, locale: string): { label: string; href: string } {
  const config = PERSONA_CONFIG[persona];
  return {
    label: `${config.label} Dashboard`,
    href: `/${locale}${config.defaultPath}`,
  };
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const { locale } = useParams();

  const allSegments = pathname.split('/').filter((s) => s !== '' && s !== locale);

  if (allSegments.length === 0) return null;

  const isPortal = allSegments[0] === 'portal';
  if (!isPortal) return null;

  const secondSegment = allSegments[1];
  const persona = secondSegment && isPersona(secondSegment) ? (secondSegment as Persona) : null;
  const isShared = secondSegment ? isSharedPortalSegment(secondSegment) : false;

  const depthSegments = persona
    ? allSegments.slice(2)
    : isShared
      ? allSegments.slice(1)
      : allSegments.slice(1);

  const rootLabel = persona
    ? getPersonaHome(persona, locale as string)
    : { label: 'Portal', href: `/${locale}/portal` };

  const isAtRoot = depthSegments.length === 0;

  return (
    <HStack as="nav" aria-label="Breadcrumb" gap={1.5} align="center" className="overflow-x-auto no-scrollbar">
      {isAtRoot ? (
        <Text as="span" variant="xs" className="font-semibold text-foreground/80 whitespace-nowrap">
          {rootLabel.label}
        </Text>
      ) : (
        <Link
          href={rootLabel.href}
          className="whitespace-nowrap"
        >
          <Text as="span" variant="xs" className="font-medium text-text-muted/50 hover:text-brand-primary transition-colors">
            {rootLabel.label}
          </Text>
        </Link>
      )}

      {depthSegments.map((segment, index) => {
        const isLast = index === depthSegments.length - 1;
        const basePath = persona
          ? `/${locale}/portal/${persona}`
          : `/${locale}/portal`;
        const path = `${basePath}/${depthSegments.slice(0, index + 1).join('/')}`;
        const label = labelForSegment(segment);

        return (
          <React.Fragment key={path}>
            <CaretRight size={10} className="text-text-muted/20 shrink-0" />
            {isLast ? (
              <Text as="span" variant="xs" className="font-semibold text-foreground/80 whitespace-nowrap">
                {label}
              </Text>
            ) : (
              <Link href={path} className="whitespace-nowrap">
                <Text as="span" variant="xs" className="font-medium text-text-muted/50 hover:text-brand-primary transition-colors">
                  {label}
                </Text>
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </HStack>
  );
}
