"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

/**
 * 🗺️ Architectural Breadcrumbs System
 * -----------------------------------
 * This component dynamically generates human-readable navigation paths 
 * based on the current URL structure. It automatically handles:
 * - I18n locale stripping
 * - Human-friendly title conversion (kebab-case to Title Case)
 * - Semantic static route mapping
 * - Active vs. Inactive state styling
 */

const breedcrumbLabels: Record<string, string> = {
  portal: 'Dashboard',
  hub: 'Operations Hub',
  wallet: 'Financial Assets',
  transfers: 'Audit Logs',
  charts: 'Market Trends',
  settings: 'System Configuration',
  profile: 'User Identity',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const { locale } = useParams();

  const segments = pathname
    .split('/')
    .filter((segment) => segment !== '' && segment !== locale);

  const getLabel = (segment: string) => {
    if (breedcrumbLabels[segment]) return breedcrumbLabels[segment];
    return segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 animate-fade-in">
      <Link href={`/${locale}/portal`} className="text-text-muted hover:text-brand-primary transition-colors flex items-center">
        <Home size={14} className="mr-0.5" />
      </Link>

      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;
        const path = `/${locale}/${segments.slice(0, index + 1).join('/')}`;

        return (
          <React.Fragment key={path}>
            <ChevronRight size={12} className="text-text-muted/40 shrink-0" />
            {isLast ? (
              <span className="text-sm font-bold text-foreground tracking-tight px-2 py-1 bg-surface/50 dark:bg-zinc-800 rounded-lg shadow-sm border border-border/10">
                {getLabel(segment)}
              </span>
            ) : (
              <Link href={path} className="text-sm font-medium text-text-muted hover:text-brand-primary transition-colors whitespace-nowrap">
                {getLabel(segment)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
